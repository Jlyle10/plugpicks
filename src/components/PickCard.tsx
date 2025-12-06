import { DailyPick } from '@/types';
import { TrendingUp } from 'lucide-react';

interface PickCardProps {
  pick: DailyPick;
}

export function PickCard({ pick }: PickCardProps) {
  const { homeTeam, awayTeam, startTime, bestBet, simulation, league } = pick;

  const gameDate = new Date(startTime);
  const formattedDate = gameDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
  const formattedTime = gameDate.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  const confidenceColor =
    bestBet.confidence >= 70
      ? 'bg-miami-teal'
      : bestBet.confidence >= 65
      ? 'bg-miami-pink'
      : 'bg-purple-500';

  return (
    <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-lg p-5 shadow-xl border border-gray-700 hover:border-miami-teal transition-all">
      <div className="flex justify-between items-start mb-4">
        <div className="flex flex-col">
          <span className="text-xs font-semibold text-miami-teal uppercase tracking-wider">
            {league.toUpperCase()}
          </span>
          <span className="text-xs text-gray-400 mt-1">
            {formattedDate} • {formattedTime}
          </span>
        </div>
        <div
          className={`${confidenceColor} text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5`}
        >
          <TrendingUp size={14} />
          {bestBet.confidence}%
        </div>
      </div>

      <div className="mb-4">
        <div className="text-sm text-gray-300 mb-1">{awayTeam}</div>
        <div className="text-lg font-bold text-white">@</div>
        <div className="text-sm text-gray-300 mt-1">{homeTeam}</div>
      </div>

      <div className="bg-gradient-to-r from-miami-teal/20 to-miami-pink/20 rounded-lg p-4 mb-4 border border-miami-teal/30">
        <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">
          Best Bet
        </div>
        <div className="text-xl font-bold text-white">{bestBet.description}</div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs">
        <div className="bg-gray-800/50 rounded p-2.5">
          <div className="text-gray-400 mb-1">Home Win</div>
          <div className="text-white font-semibold">
            {Math.round(simulation.homeWinPct * 100)}%
          </div>
        </div>
        <div className="bg-gray-800/50 rounded p-2.5">
          <div className="text-gray-400 mb-1">Home Cover</div>
          <div className="text-white font-semibold">
            {Math.round(simulation.homeCoverPct * 100)}%
          </div>
        </div>
        <div className="bg-gray-800/50 rounded p-2.5">
          <div className="text-gray-400 mb-1">Over</div>
          <div className="text-white font-semibold">
            {Math.round(simulation.overPct * 100)}%
          </div>
        </div>
        <div className="bg-gray-800/50 rounded p-2.5">
          <div className="text-gray-400 mb-1">Under</div>
          <div className="text-white font-semibold">
            {Math.round(simulation.underPct * 100)}%
          </div>
        </div>
      </div>

      <div className="mt-3 text-center text-xs text-gray-500">
        {simulation.sims.toLocaleString()} simulations
      </div>
    </div>
  );
}
