import { League, NormalizedGame, TeamStats, SimulationResult } from '@/types';

const NUM_SIMS = 10000;
const HOME_FIELD_ADVANTAGE = 2.5;

function normalRandom(mean: number, stdDev: number): number {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  const num = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  return num * stdDev + mean;
}

export function runSimulation(
  game: NormalizedGame,
  homeStats: TeamStats,
  awayStats: TeamStats
): SimulationResult {
  const { league, total, spread } = game;

  let homeWins = 0;
  let homeCovers = 0;
  let awayCovers = 0;
  let overs = 0;
  let unders = 0;

  for (let i = 0; i < NUM_SIMS; i++) {
    const { homeScore, awayScore } = simulateGame(
      league,
      total,
      homeStats,
      awayStats
    );

    if (homeScore > awayScore) {
      homeWins++;
    }

    const margin = homeScore - awayScore;
    if (margin > spread) {
      homeCovers++;
    } else if (margin < spread) {
      awayCovers++;
    }

    const totalScore = homeScore + awayScore;
    if (totalScore > total) {
      overs++;
    } else if (totalScore < total) {
      unders++;
    }
  }

  return {
    sims: NUM_SIMS,
    homeWinPct: homeWins / NUM_SIMS,
    homeCoverPct: homeCovers / NUM_SIMS,
    awayCoverPct: awayCovers / NUM_SIMS,
    overPct: overs / NUM_SIMS,
    underPct: unders / NUM_SIMS,
  };
}

function simulateGame(
  league: League,
  total: number,
  homeStats: TeamStats,
  awayStats: TeamStats
): { homeScore: number; awayScore: number } {
  if (league === 'ncaab') {
    return simulateNCAABGame(total, homeStats, awayStats);
  } else {
    return simulateFootballGame(total, homeStats, awayStats);
  }
}

function simulateFootballGame(
  total: number,
  homeStats: TeamStats,
  awayStats: TeamStats
): { homeScore: number; awayScore: number } {
  const baseScore = total / 2;

  const homeOffAdj = (homeStats.offPointsPerGame || baseScore) - baseScore;
  const homeDefAdj = baseScore - (homeStats.defPointsPerGame || baseScore);
  const awayOffAdj = (awayStats.offPointsPerGame || baseScore) - baseScore;
  const awayDefAdj = baseScore - (awayStats.defPointsPerGame || baseScore);

  const homePace = homeStats.pace || 65;
  const awayPace = awayStats.pace || 65;
  const avgPace = 65;
  const paceAdj = ((homePace + awayPace) / 2 - avgPace) / avgPace;

  let homeExpected = baseScore + homeOffAdj + awayDefAdj + HOME_FIELD_ADVANTAGE;
  let awayExpected = baseScore + awayOffAdj + homeDefAdj;

  homeExpected += homeExpected * paceAdj * 0.3;
  awayExpected += awayExpected * paceAdj * 0.3;

  const stdDev = 7 + Math.abs(paceAdj) * 10;

  const homeScore = Math.max(0, normalRandom(homeExpected, stdDev));
  const awayScore = Math.max(0, normalRandom(awayExpected, stdDev));

  return { homeScore, awayScore };
}

function simulateNCAABGame(
  total: number,
  homeStats: TeamStats,
  awayStats: TeamStats
): { homeScore: number; awayScore: number } {
  const baseScore = total / 2;

  const homeOffEff = homeStats.offEfficiency || 100;
  const homeDefEff = homeStats.defEfficiency || 100;
  const awayOffEff = awayStats.offEfficiency || 100;
  const awayDefEff = awayStats.defEfficiency || 100;

  const homeTempo = homeStats.tempo || 70;
  const awayTempo = awayStats.tempo || 70;
  const avgTempo = 70;
  const tempoFactor = ((homeTempo + awayTempo) / 2) / avgTempo;

  const homeEffAdj = (homeOffEff / 100) * (100 / awayDefEff);
  const awayEffAdj = (awayOffEff / 100) * (100 / homeDefEff);

  let homeExpected = baseScore * homeEffAdj * tempoFactor + HOME_FIELD_ADVANTAGE;
  let awayExpected = baseScore * awayEffAdj * tempoFactor;

  const totalExpected = homeExpected + awayExpected;
  if (totalExpected > 0) {
    const scaleFactor = total / totalExpected;
    homeExpected *= scaleFactor;
    awayExpected *= scaleFactor;
  }

  const stdDev = 8 + Math.abs(tempoFactor - 1) * 10;

  const homeScore = Math.max(0, normalRandom(homeExpected, stdDev));
  const awayScore = Math.max(0, normalRandom(awayExpected, stdDev));

  return { homeScore, awayScore };
}
