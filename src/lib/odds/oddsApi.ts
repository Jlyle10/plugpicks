import { League, SportKey, NormalizedGame } from '@/types';

const LEAGUE_TO_SPORT_KEY: Record<League, SportKey> = {
  nfl: 'americanfootball_nfl',
  ncaaf: 'americanfootball_ncaaf',
  ncaab: 'basketball_ncaab',
};

const SPORT_TITLES: Record<SportKey, string> = {
  americanfootball_nfl: 'NFL',
  americanfootball_ncaaf: 'NCAAF',
  basketball_ncaab: 'NCAAB',
};

interface OddsApiOutcome {
  name: string;
  price?: number;
  point?: number;
}

interface OddsApiMarket {
  key: string;
  outcomes: OddsApiOutcome[];
}

interface OddsApiBookmaker {
  key: string;
  markets: OddsApiMarket[];
}

interface OddsApiEvent {
  id: string;
  sport_key: string;
  sport_title: string;
  commence_time: string;
  home_team: string;
  away_team: string;
  bookmakers: OddsApiBookmaker[];
}

export async function fetchOdds(league: League): Promise<NormalizedGame[]> {
  const sportKey = LEAGUE_TO_SPORT_KEY[league];
  const apiKey = process.env.ODDS_API_KEY;

  console.log('[ODDS_API] Starting fetch for league:', league);
  console.log('[ODDS_API] Sport key:', sportKey);
  console.log('[ODDS_API] API key configured:', !!apiKey);

  if (!apiKey) {
    const error = 'ODDS_API_KEY is not configured in environment variables';
    console.error('[ODDS_API] ERROR:', error);
    throw new Error(error);
  }

  const url = new URL(`https://api.the-odds-api.com/v4/sports/${sportKey}/odds`);
  url.searchParams.append('apiKey', apiKey);
  url.searchParams.append('regions', 'us');
  url.searchParams.append('markets', 'h2h,spreads,totals');
  url.searchParams.append('oddsFormat', 'american');
  url.searchParams.append('dateFormat', 'iso');

  console.log('[ODDS_API] FETCHING ODDS FROM URL:', url.toString().replace(apiKey, 'REDACTED'));

  const response = await fetch(url.toString());

  console.log('[ODDS_API] RESPONSE STATUS:', response.status, response.statusText);

  if (!response.ok) {
    const errorText = await response.text();
    console.error('[ODDS_API] ERROR RESPONSE:', errorText);
    throw new Error(`Odds API error: ${response.status} ${response.statusText} - ${errorText}`);
  }

  const events: OddsApiEvent[] = await response.json();

  console.log('[ODDS_API] RESPONSE BODY - Total events received:', events.length);
  console.log('[ODDS_API] Event IDs:', events.map(e => e.id));

  const now = new Date();
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const oneWeekOut = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const filtered = events.filter((event) => {
    const gameTime = new Date(event.commence_time);
    return gameTime >= startOfToday && gameTime <= oneWeekOut;
  });

  console.log('[ODDS_API] Games in next 7 days:', filtered.length);
  console.log('[ODDS_API] Filtered games:', filtered.map(e => `${e.away_team} @ ${e.home_team}`));

  return filtered.map((event) => normalizeGame(event, league, sportKey));
}

function normalizeGame(event: OddsApiEvent, league: League, sportKey: SportKey): NormalizedGame {
  const bookmaker = event.bookmakers[0];

  if (!bookmaker) {
    throw new Error(`No bookmakers found for game ${event.id}`);
  }

  const spreadsMarket = bookmaker.markets.find((m) => m.key === 'spreads');
  const totalsMarket = bookmaker.markets.find((m) => m.key === 'totals');
  const h2hMarket = bookmaker.markets.find((m) => m.key === 'h2h');

  const homeOutcomeSpread = spreadsMarket?.outcomes.find((o) => o.name === event.home_team);
  const spread = homeOutcomeSpread?.point ?? 0;

  const overOutcome = totalsMarket?.outcomes.find((o) => o.name === 'Over');
  const total = overOutcome?.point ?? 0;

  const homeOutcomeH2h = h2hMarket?.outcomes.find((o) => o.name === event.home_team);
  const awayOutcomeH2h = h2hMarket?.outcomes.find((o) => o.name === event.away_team);
  const homeMl = homeOutcomeH2h?.price ?? 0;
  const awayMl = awayOutcomeH2h?.price ?? 0;

  return {
    gameId: event.id,
    league,
    sportKey,
    sportTitle: SPORT_TITLES[sportKey],
    homeTeam: event.home_team,
    awayTeam: event.away_team,
    startTime: event.commence_time,
    spread,
    total,
    homeMl,
    awayMl,
  };
}
