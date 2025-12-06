export type League = 'nfl' | 'ncaaf' | 'ncaab';

export type SportKey = 'americanfootball_nfl' | 'americanfootball_ncaaf' | 'basketball_ncaab';

export type BetType = 'spread_home' | 'spread_away' | 'total_over' | 'total_under';

export interface NormalizedGame {
  gameId: string;
  league: League;
  sportKey: SportKey;
  sportTitle: string;
  homeTeam: string;
  awayTeam: string;
  startTime: string;
  spread: number;
  total: number;
  homeMl: number;
  awayMl: number;
}

export interface TeamStats {
  offPointsPerGame?: number;
  defPointsPerGame?: number;
  pace?: number;
  offEfficiency?: number;
  defEfficiency?: number;
  tempo?: number;
}

export interface SimulationResult {
  sims: number;
  homeWinPct: number;
  homeCoverPct: number;
  awayCoverPct: number;
  overPct: number;
  underPct: number;
}

export interface BestBet {
  type: BetType;
  line: number;
  probability: number;
  confidence: number;
  description: string;
}

export interface DailyPick {
  gameId: string;
  league: League;
  homeTeam: string;
  awayTeam: string;
  startTime: string;
  bestBet: BestBet;
  simulation: SimulationResult;
}

export interface DailyPicksResponse {
  league: League;
  picks: DailyPick[];
}
