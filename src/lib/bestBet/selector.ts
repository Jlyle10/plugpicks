import { BestBet, SimulationResult, NormalizedGame } from '@/types';

function calculateConfidence(probability: number): number {
  const edge = probability - 0.5;
  const edgeMultiplier = 1.2;
  const confidence = 0.5 + (edge * edgeMultiplier);
  const clampedConfidence = Math.max(0, Math.min(1, confidence));
  return Math.round(clampedConfidence * 100);
}

export function selectBestBet(
  game: NormalizedGame,
  simulation: SimulationResult
): BestBet | null {
  const candidates: Array<{ bet: BestBet; probability: number }> = [];

  candidates.push({
    bet: {
      type: 'spread_home',
      line: game.spread,
      probability: simulation.homeCoverPct,
      confidence: calculateConfidence(simulation.homeCoverPct),
      description: `${game.homeTeam} ${game.spread > 0 ? '+' : ''}${game.spread}`,
    },
    probability: simulation.homeCoverPct,
  });

  candidates.push({
    bet: {
      type: 'spread_away',
      line: -game.spread,
      probability: simulation.awayCoverPct,
      confidence: calculateConfidence(simulation.awayCoverPct),
      description: `${game.awayTeam} ${-game.spread > 0 ? '+' : ''}${-game.spread}`,
    },
    probability: simulation.awayCoverPct,
  });

  candidates.push({
    bet: {
      type: 'total_over',
      line: game.total,
      probability: simulation.overPct,
      confidence: calculateConfidence(simulation.overPct),
      description: `Over ${game.total}`,
    },
    probability: simulation.overPct,
  });

  candidates.push({
    bet: {
      type: 'total_under',
      line: game.total,
      probability: simulation.underPct,
      confidence: calculateConfidence(simulation.underPct),
      description: `Under ${game.total}`,
    },
    probability: simulation.underPct,
  });

  candidates.sort((a, b) => b.probability - a.probability);

  const best = candidates[0];

  if (best.bet.confidence < 65) {
    return null;
  }

  return best.bet;
}
