import { League, TeamStats } from '@/types';

const BASE_URL = process.env.STATS_API_BASE_URL || 'https://api.sportsdata.io/v3';
const API_KEY = process.env.STATS_API_KEY;

interface StatsCache {
  [teamName: string]: TeamStats;
}

const statsCache: Record<League, StatsCache> = {
  nfl: {},
  ncaaf: {},
  ncaab: {},
};

export async function fetchTeamStats(league: League, teamName: string): Promise<TeamStats> {
  if (statsCache[league][teamName]) {
    return statsCache[league][teamName];
  }

  try {
    let stats: TeamStats;

    switch (league) {
      case 'nfl':
        stats = await fetchNFLStats(teamName);
        break;
      case 'ncaaf':
        stats = await fetchNCAAFStats(teamName);
        break;
      case 'ncaab':
        stats = await fetchNCAABStats(teamName);
        break;
      default:
        stats = {};
    }

    statsCache[league][teamName] = stats;
    return stats;
  } catch (error) {
    console.error(`Error fetching stats for ${teamName}:`, error);
    return {};
  }
}

async function fetchNFLStats(teamName: string): Promise<TeamStats> {
  console.log('[STATS_API] Fetching NFL stats for:', teamName);
  console.log('[STATS_API] API key configured:', !!API_KEY);
  console.log('[STATS_API] Base URL:', BASE_URL);

  if (!API_KEY) {
    console.warn('[STATS_API] STATS_API_KEY not configured, returning default stats');
    return {};
  }

  try {
    const teamsUrl = `${BASE_URL}/nfl/scores/json/Teams`;
    console.log('[STATS_API] Fetching teams from:', teamsUrl);

    const response = await fetch(teamsUrl, {
      headers: {
        'Ocp-Apim-Subscription-Key': API_KEY,
      },
    });

    console.log('[STATS_API] Teams response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[STATS_API] Teams fetch failed:', errorText);
      return {};
    }

    const teams = await response.json();
    console.log('[STATS_API] Total teams fetched:', teams.length);

    let team = teams.find((t: any) =>
      t.FullName === teamName ||
      t.Name === teamName ||
      t.Key === teamName
    );

    if (!team) {
      team = teams.find((t: any) =>
        (t.FullName && t.FullName.toLowerCase().includes(teamName.toLowerCase())) ||
        (t.Name && teamName.toLowerCase().includes(t.Name.toLowerCase())) ||
        (t.City && teamName.toLowerCase().includes(t.City.toLowerCase()))
      );
    }

    if (!team) {
      console.warn('[STATS_API] Team not found:', teamName);
      console.warn('[STATS_API] Available teams sample:', teams.slice(0, 5).map((t: any) => t.FullName || t.Name));
      return {};
    }

    console.log('[STATS_API] Team found:', team.Key);

    const statsUrl = `${BASE_URL}/nfl/stats/json/TeamSeasonStats/2024`;
    console.log('[STATS_API] Fetching stats from:', statsUrl);

    const statsResponse = await fetch(statsUrl, {
      headers: {
        'Ocp-Apim-Subscription-Key': API_KEY,
      },
    });

    console.log('[STATS_API] Stats response status:', statsResponse.status);

    if (!statsResponse.ok) {
      const errorText = await statsResponse.text();
      console.error('[STATS_API] Stats fetch failed:', errorText);
      return {};
    }

    const allStats = await statsResponse.json();
    const teamStats = allStats.find((s: any) => s.Team === team.Key);

    if (!teamStats) {
      console.warn('[STATS_API] Stats not found for team:', team.Key);
      return {};
    }

    console.log('[STATS_API] Stats retrieved successfully for:', teamName);

    return {
      offPointsPerGame: teamStats.PointsPerGame || 21,
      defPointsPerGame: teamStats.OpponentPointsPerGame || 21,
      pace: teamStats.PlaysPerGame || 65,
    };
  } catch (error) {
    console.error('[STATS_API] Exception fetching NFL stats:', error);
    return {};
  }
}

function findCollegeTeam(teams: any[], teamName: string): any | undefined {
  let team = teams.find((t: any) =>
    t.School === teamName ||
    t.Name === teamName ||
    t.Key === teamName
  );

  if (!team) {
    const lowerName = teamName.toLowerCase();
    const candidates = teams.filter((t: any) => {
      const school = (t.School || '').toLowerCase();
      return school && lowerName.includes(school);
    });

    if (candidates.length === 1) {
      team = candidates[0];
    } else if (candidates.length > 1) {
      candidates.sort((a, b) => b.School.length - a.School.length);
      team = candidates[0];
    }
  }

  return team;
}

async function fetchNCAAFStats(teamName: string): Promise<TeamStats> {
  console.log('[STATS_API] Fetching NCAAF stats for:', teamName);

  if (!API_KEY) {
    console.warn('[STATS_API] STATS_API_KEY not configured, returning default stats');
    return {};
  }

  try {
    const teamsUrl = `${BASE_URL}/cfb/scores/json/Teams`;
    console.log('[STATS_API] Fetching teams from:', teamsUrl);

    const response = await fetch(teamsUrl, {
      headers: {
        'Ocp-Apim-Subscription-Key': API_KEY,
      },
    });

    console.log('[STATS_API] Teams response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[STATS_API] Teams fetch failed:', errorText);
      return {};
    }

    const teams = await response.json();
    console.log('[STATS_API] Total teams fetched:', teams.length);

    const team = findCollegeTeam(teams, teamName);

    if (!team) {
      console.warn('[STATS_API] Team not found:', teamName);
      console.warn('[STATS_API] Available teams sample:', teams.slice(0, 5).map((t: any) => t.School || t.Name));
      return {};
    }

    console.log('[STATS_API] Team found:', team.Key, '-', team.School);

    const statsUrl = `${BASE_URL}/cfb/stats/json/TeamSeasonStats/2024`;
    console.log('[STATS_API] Fetching stats from:', statsUrl);

    const statsResponse = await fetch(statsUrl, {
      headers: {
        'Ocp-Apim-Subscription-Key': API_KEY,
      },
    });

    console.log('[STATS_API] Stats response status:', statsResponse.status);

    if (!statsResponse.ok) {
      const errorText = await statsResponse.text();
      console.error('[STATS_API] Stats fetch failed:', errorText);
      return {};
    }

    const allStats = await statsResponse.json();
    const teamStats = allStats.find((s: any) => s.Team === team.Key);

    if (!teamStats) {
      console.warn('[STATS_API] Stats not found for team:', team.Key);
      return {};
    }

    console.log('[STATS_API] Stats retrieved successfully for:', teamName);

    return {
      offPointsPerGame: teamStats.PointsPerGame || 28,
      defPointsPerGame: teamStats.OpponentPointsPerGame || 28,
      pace: teamStats.PlaysPerGame || 70,
    };
  } catch (error) {
    console.error('[STATS_API] Exception fetching NCAAF stats:', error);
    return {};
  }
}

async function fetchNCAABStats(teamName: string): Promise<TeamStats> {
  console.log('[STATS_API] Fetching NCAAB stats for:', teamName);

  if (!API_KEY) {
    console.warn('[STATS_API] STATS_API_KEY not configured, returning default stats');
    return {};
  }

  try {
    const teamsUrl = `${BASE_URL}/cbb/scores/json/Teams`;
    console.log('[STATS_API] Fetching teams from:', teamsUrl);

    const response = await fetch(teamsUrl, {
      headers: {
        'Ocp-Apim-Subscription-Key': API_KEY,
      },
    });

    console.log('[STATS_API] Teams response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[STATS_API] Teams fetch failed:', errorText);
      return {};
    }

    const teams = await response.json();
    console.log('[STATS_API] Total teams fetched:', teams.length);

    const team = findCollegeTeam(teams, teamName);

    if (!team) {
      console.warn('[STATS_API] Team not found:', teamName);
      console.warn('[STATS_API] Available teams sample:', teams.slice(0, 5).map((t: any) => t.School || t.Name));
      return {};
    }

    console.log('[STATS_API] Team found:', team.Key, '-', team.School);

    const statsUrl = `${BASE_URL}/cbb/stats/json/TeamSeasonStats/2025`;
    console.log('[STATS_API] Fetching stats from:', statsUrl);

    const statsResponse = await fetch(statsUrl, {
      headers: {
        'Ocp-Apim-Subscription-Key': API_KEY,
      },
    });

    console.log('[STATS_API] Stats response status:', statsResponse.status);

    if (!statsResponse.ok) {
      const errorText = await statsResponse.text();
      console.error('[STATS_API] Stats fetch failed:', errorText);
      return {};
    }

    const allStats = await statsResponse.json();
    const teamStats = allStats.find((s: any) => s.Team === team.Key);

    if (!teamStats) {
      console.warn('[STATS_API] Stats not found for team:', team.Key);
      return {};
    }

    console.log('[STATS_API] Stats retrieved successfully for:', teamName);

    const gamesPlayed = teamStats.Games || 1;
    const possessionsPerGame = teamStats.Possessions / gamesPlayed;
    const offEff = (teamStats.Points / teamStats.Possessions) * 100;

    const defEff = 100;

    console.log('[STATS_API] Calculated CBB stats:');
    console.log('[STATS_API]   Points:', teamStats.Points, 'Games:', gamesPlayed);
    console.log('[STATS_API]   PPG:', (teamStats.Points / gamesPlayed).toFixed(1));
    console.log('[STATS_API]   Offensive Efficiency:', offEff.toFixed(1));
    console.log('[STATS_API]   Defensive Efficiency:', defEff, '(estimated league average)');
    console.log('[STATS_API]   Tempo:', possessionsPerGame.toFixed(1));

    return {
      offEfficiency: offEff,
      defEfficiency: defEff,
      tempo: possessionsPerGame,
    };
  } catch (error) {
    console.error('[STATS_API] Exception fetching NCAAB stats:', error);
    return {};
  }
}

export function clearStatsCache() {
  statsCache.nfl = {};
  statsCache.ncaaf = {};
  statsCache.ncaab = {};
}
