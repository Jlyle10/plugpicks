import type { NextApiRequest, NextApiResponse } from 'next';
import { fetchOdds } from '@/lib/odds/oddsApi';
import { fetchTeamStats } from '@/lib/stats/statsApi';
import { runSimulation } from '@/lib/simulation/monteCarlo';
import { selectBestBet } from '@/lib/bestBet/selector';
import { League, DailyPicksResponse, DailyPick, TeamStats } from '@/types';
import { getCachedPicks, storePicks } from '@/lib/database/picks';

function isSameDay(date1: Date, date2: Date): boolean {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

function hasValidStats(stats: TeamStats, league: League): boolean {
  if (!stats || Object.keys(stats).length === 0) {
    return false;
  }

  if (league === 'ncaab') {
    return !!(stats.offEfficiency && stats.defEfficiency && stats.tempo);
  } else {
    return !!(stats.offPointsPerGame && stats.defPointsPerGame && stats.pace);
  }
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<DailyPicksResponse | { error: string }>
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { league, refresh } = req.query;

  if (!league || typeof league !== 'string') {
    return res.status(400).json({ error: 'League parameter is required' });
  }

  const validLeagues: League[] = ['nfl', 'ncaaf', 'ncaab'];
  if (!validLeagues.includes(league as League)) {
    return res.status(400).json({ error: 'Invalid league' });
  }

  const forceRefresh = refresh === 'true';

  try {
    console.log('[DAILY_PICKS] ========================================');
    console.log('[DAILY_PICKS] Request received for league:', league);
    console.log('[DAILY_PICKS] Force refresh:', forceRefresh);
    console.log('[DAILY_PICKS] Environment check:');
    console.log('[DAILY_PICKS]   ODDS_API_KEY configured:', !!process.env.ODDS_API_KEY);
    console.log('[DAILY_PICKS]   STATS_API_KEY configured:', !!process.env.STATS_API_KEY);
    console.log('[DAILY_PICKS]   SUPABASE_URL configured:', !!process.env.NEXT_PUBLIC_SUPABASE_URL);
    console.log('[DAILY_PICKS]   SUPABASE_ANON_KEY configured:', !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

    if (!process.env.ODDS_API_KEY) {
      const errorMsg = 'CRITICAL: ODDS_API_KEY is not configured in environment variables';
      console.error('[DAILY_PICKS]', errorMsg);
      return res.status(500).json({ error: errorMsg });
    }

    console.log('[DAILY_PICKS] Checking cache...');
    let existingPicks: DailyPick[] = [];

    try {
      const cachedPicks = await getCachedPicks(league as League);
      if (cachedPicks && cachedPicks.length > 0) {
        if (!forceRefresh) {
          console.log('[DAILY_PICKS] Cache hit! Returning', cachedPicks.length, 'cached picks');
          return res.status(200).json({
            league: league as League,
            picks: cachedPicks,
          });
        }

        const now = new Date();
        const todaysGames = cachedPicks.filter((pick) => {
          const gameTime = new Date(pick.startTime);
          return isSameDay(gameTime, now);
        });
        existingPicks = todaysGames;
        console.log('[DAILY_PICKS] Preserved', existingPicks.length, 'picks from today');
      } else {
        console.log('[DAILY_PICKS] Cache miss or empty, fetching fresh data');
      }
    } catch (cacheError) {
      console.warn('[DAILY_PICKS] Cache lookup failed, continuing with fresh data:', cacheError);
    }

    console.log('[DAILY_PICKS] Fetching odds...');
    const games = await fetchOdds(league as League);
    console.log('[DAILY_PICKS] Received', games.length, 'games from odds API');

    if (games.length === 0 && existingPicks.length === 0) {
      console.log('[DAILY_PICKS] No games available for processing');
      return res.status(200).json({
        league: league as League,
        picks: [],
      });
    }

    const now = new Date();
    const existingGameIds = new Set(existingPicks.map(pick => pick.gameId));
    const gamesToProcess = games.filter((game) => {
      const gameTime = new Date(game.startTime);
      return gameTime >= now && !existingGameIds.has(game.gameId);
    });

    console.log('[DAILY_PICKS] Processing', gamesToProcess.length, 'games that have not started');

    const picks: DailyPick[] = [];

    for (const game of gamesToProcess) {
      console.log('[DAILY_PICKS] Processing game:', `${game.awayTeam} @ ${game.homeTeam}`);
      try {
        const homeStats = await fetchTeamStats(league as League, game.homeTeam);
        const awayStats = await fetchTeamStats(league as League, game.awayTeam);

        if (!hasValidStats(homeStats, league as League) || !hasValidStats(awayStats, league as League)) {
          console.warn(`[DAILY_PICKS] Skipping ${game.awayTeam} @ ${game.homeTeam} - missing valid team stats`);
          continue;
        }

        console.log('[DAILY_PICKS] Running simulation for game:', game.gameId);
        const simulation = runSimulation(game, homeStats, awayStats);
        const bestBet = selectBestBet(game, simulation);

        if (bestBet) {
          console.log('[DAILY_PICKS] Best bet found:', bestBet.type, 'with confidence:', bestBet.confidence);
          picks.push({
            gameId: game.gameId,
            league: game.league,
            homeTeam: game.homeTeam,
            awayTeam: game.awayTeam,
            startTime: game.startTime,
            bestBet,
            simulation,
          });
        } else {
          console.log('[DAILY_PICKS] No suitable bet found for game:', game.gameId);
        }
      } catch (gameError) {
        console.error(`[DAILY_PICKS] Error processing game ${game.gameId}:`, gameError);
      }
    }

    const allPicks = [...existingPicks, ...picks];
    console.log('[DAILY_PICKS] Total picks before filtering:', allPicks.length, '(', existingPicks.length, 'preserved +', picks.length, 'new )');

    const filteredPicks = allPicks.filter(pick => pick.bestBet.confidence >= 0.75);
    console.log('[DAILY_PICKS] Picks after 75% confidence filter:', filteredPicks.length);

    filteredPicks.sort((a, b) => b.bestBet.confidence - a.bestBet.confidence);

    try {
      console.log('[DAILY_PICKS] Storing', filteredPicks.length, 'filtered picks in cache...');
      await storePicks(filteredPicks, league as League);
      console.log('[DAILY_PICKS] Cache updated successfully');
    } catch (storeError) {
      console.warn('[DAILY_PICKS] Failed to store picks in cache:', storeError);
    }

    console.log('[DAILY_PICKS] Returning', filteredPicks.length, 'picks to client (75%+ confidence)');
    console.log('[DAILY_PICKS] ========================================');

    return res.status(200).json({
      league: league as League,
      picks: filteredPicks,
    });
  } catch (error) {
    console.error('[DAILY_PICKS] CRITICAL ERROR generating daily picks:', error);
    console.error('[DAILY_PICKS] Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
    });
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to generate picks',
    });
  }
}
