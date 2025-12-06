import { supabase, isSupabaseConfigured } from '../supabase/client';
import { DailyPick, League } from '@/types';

export async function getCachedPicks(league: League): Promise<DailyPick[] | null> {
  if (!isSupabaseConfigured) {
    console.warn('Supabase not configured, skipping cache lookup');
    return null;
  }

  try {
    const now = new Date();
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);
    const oneWeekOut = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const { data, error } = await supabase
      .from('daily_picks')
      .select('*')
      .eq('league', league)
      .gte('start_time', startOfToday.toISOString())
      .lte('start_time', oneWeekOut.toISOString())
      .order('bet_confidence', { ascending: false });

    if (error) {
      console.error('Error fetching cached picks:', error);
      return null;
    }

    if (!data || data.length === 0) {
      return null;
    }

    return data.map((row) => ({
      gameId: row.game_id,
      league: row.league as League,
      homeTeam: row.home_team,
      awayTeam: row.away_team,
      startTime: row.start_time,
      bestBet: {
        type: row.bet_type,
        line: parseFloat(row.bet_line),
        probability: parseFloat(row.bet_probability),
        confidence: parseFloat(row.bet_confidence),
        description: row.bet_description,
      },
      simulation: row.simulation_result,
    }));
  } catch (error) {
    console.error('Error in getCachedPicks:', error);
    return null;
  }
}

export async function storePicks(picks: DailyPick[], league: League): Promise<boolean> {
  if (!isSupabaseConfigured) {
    console.warn('Supabase not configured, skipping cache storage');
    return false;
  }

  try {
    const now = new Date();
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date(now);
    endOfToday.setHours(23, 59, 59, 999);
    const oneWeekOut = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const { error: deleteError } = await supabase
      .from('daily_picks')
      .delete()
      .eq('league', league)
      .gte('start_time', startOfToday.toISOString())
      .lte('start_time', oneWeekOut.toISOString());

    if (deleteError) {
      console.error('Error clearing old picks:', deleteError);
      return false;
    }

    if (picks.length === 0) {
      return true;
    }

    const picksToStore = picks.filter((pick) => {
      const gameTime = new Date(pick.startTime);
      return gameTime >= startOfToday && gameTime <= oneWeekOut;
    });

    if (picksToStore.length === 0) {
      return true;
    }

    const rows = picksToStore.map((pick) => {
      const gameDate = new Date(pick.startTime);
      const pickDate = gameDate.toISOString().split('T')[0];

      return {
        pick_date: pickDate,
        league,
        game_id: pick.gameId,
        home_team: pick.homeTeam,
        away_team: pick.awayTeam,
        start_time: pick.startTime,
        bet_type: pick.bestBet.type,
        bet_line: pick.bestBet.line,
        bet_probability: pick.bestBet.probability,
        bet_confidence: pick.bestBet.confidence,
        bet_description: pick.bestBet.description,
        simulation_result: pick.simulation,
      };
    });

    const { error: insertError } = await supabase.from('daily_picks').insert(rows);

    if (insertError) {
      console.error('Error storing picks:', insertError);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error in storePicks:', error);
    return false;
  }
}
