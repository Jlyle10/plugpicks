import type { NextApiRequest, NextApiResponse } from 'next';
import { fetchOdds } from '@/lib/odds/oddsApi';
import { fetchTeamStats } from '@/lib/stats/statsApi';
import { runSimulation } from '@/lib/simulation/monteCarlo';
import { selectBestBet } from '@/lib/bestBet/selector';
import { League, DailyPick, TeamStats } from '@/types';
import { storePicks } from '@/lib/database/picks';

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
  res: NextApiResponse
) {
  if (req.method !== 'POST' && req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const authHeader = req.headers.authorization;
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const leagues: League[] = ['nfl', 'ncaaf', 'ncaab'];
  const results: Record<string, { success: boolean; count: number; skipped?: number; error?: string }> = {};

  for (const league of leagues) {
    try {
      const games = await fetchOdds(league);
      const picks: DailyPick[] = [];
      let skippedCount = 0;

      for (const game of games) {
        const homeStats = await fetchTeamStats(league, game.homeTeam);
        const awayStats = await fetchTeamStats(league, game.awayTeam);

        if (!hasValidStats(homeStats, league) || !hasValidStats(awayStats, league)) {
          console.warn(`[PICKS] Skipping ${game.awayTeam} @ ${game.homeTeam} - missing valid team stats`);
          skippedCount++;
          continue;
        }

        const simulation = runSimulation(game, homeStats, awayStats);
        const bestBet = selectBestBet(game, simulation);

        if (bestBet) {
          picks.push({
            gameId: game.gameId,
            league: game.league,
            homeTeam: game.homeTeam,
            awayTeam: game.awayTeam,
            startTime: game.startTime,
            bestBet,
            simulation,
          });
        }
      }

      const filteredPicks = picks.filter(pick => pick.bestBet.confidence >= 0.75);
      filteredPicks.sort((a, b) => b.bestBet.confidence - a.bestBet.confidence);

      const success = await storePicks(filteredPicks, league);
      results[league] = {
        success,
        count: filteredPicks.length,
        skipped: skippedCount
      };
    } catch (error) {
      console.error(`Error refreshing picks for ${league}:`, error);
      results[league] = {
        success: false,
        count: 0,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  const allSuccessful = Object.values(results).every((r) => r.success);
  const statusCode = allSuccessful ? 200 : 207;

  return res.status(statusCode).json({
    message: 'Pick refresh completed',
    timestamp: new Date().toISOString(),
    results,
  });
}
