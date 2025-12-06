import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { PickCard } from './components/PickCard';
import { League, DailyPicksResponse } from './types';

const MOCK_DATA: Record<League, DailyPicksResponse> = {
  nfl: {
    league: 'nfl',
    picks: [
      {
        gameId: '1',
        league: 'nfl',
        homeTeam: 'Kansas City Chiefs',
        awayTeam: 'Buffalo Bills',
        startTime: new Date(Date.now() + 86400000).toISOString(),
        bestBet: {
          type: 'spread_home',
          line: -3.5,
          probability: 0.72,
          confidence: 72,
          description: 'Chiefs -3.5',
        },
        simulation: {
          sims: 10000,
          homeWinPct: 0.68,
          homeCoverPct: 0.72,
          awayCoverPct: 0.28,
          overPct: 0.54,
          underPct: 0.46,
        },
      },
      {
        gameId: '2',
        league: 'nfl',
        homeTeam: 'San Francisco 49ers',
        awayTeam: 'Dallas Cowboys',
        startTime: new Date(Date.now() + 90000000).toISOString(),
        bestBet: {
          type: 'total_over',
          line: 48.5,
          probability: 0.68,
          confidence: 68,
          description: 'Over 48.5',
        },
        simulation: {
          sims: 10000,
          homeWinPct: 0.61,
          homeCoverPct: 0.58,
          awayCoverPct: 0.42,
          overPct: 0.68,
          underPct: 0.32,
        },
      },
    ],
  },
  ncaaf: {
    league: 'ncaaf',
    picks: [
      {
        gameId: '3',
        league: 'ncaaf',
        homeTeam: 'Georgia Bulldogs',
        awayTeam: 'Alabama Crimson Tide',
        startTime: new Date(Date.now() + 86400000).toISOString(),
        bestBet: {
          type: 'spread_away',
          line: 2.5,
          probability: 0.66,
          confidence: 66,
          description: 'Alabama +2.5',
        },
        simulation: {
          sims: 10000,
          homeWinPct: 0.52,
          homeCoverPct: 0.34,
          awayCoverPct: 0.66,
          overPct: 0.51,
          underPct: 0.49,
        },
      },
    ],
  },
  ncaab: {
    league: 'ncaab',
    picks: [
      {
        gameId: '4',
        league: 'ncaab',
        homeTeam: 'Duke Blue Devils',
        awayTeam: 'North Carolina Tar Heels',
        startTime: new Date(Date.now() + 86400000).toISOString(),
        bestBet: {
          type: 'total_under',
          line: 152.5,
          probability: 0.71,
          confidence: 71,
          description: 'Under 152.5',
        },
        simulation: {
          sims: 10000,
          homeWinPct: 0.55,
          homeCoverPct: 0.48,
          awayCoverPct: 0.52,
          overPct: 0.29,
          underPct: 0.71,
        },
      },
    ],
  },
};

export default function App() {
  const [selectedLeague, setSelectedLeague] = useState<League>('nfl');
  const [data, setData] = useState<DailyPicksResponse | null>(null);

  useEffect(() => {
    setData(MOCK_DATA[selectedLeague]);
  }, [selectedLeague]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>PlugPicks</Text>
          <Text style={styles.subtitle}>AI-Powered Betting Insights</Text>
        </View>

        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, selectedLeague === 'nfl' && styles.tabActive]}
            onPress={() => setSelectedLeague('nfl')}
          >
            <Text style={[styles.tabText, selectedLeague === 'nfl' && styles.tabTextActive]}>
              NFL
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, selectedLeague === 'ncaaf' && styles.tabActive]}
            onPress={() => setSelectedLeague('ncaaf')}
          >
            <Text style={[styles.tabText, selectedLeague === 'ncaaf' && styles.tabTextActive]}>
              CFB
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, selectedLeague === 'ncaab' && styles.tabActive]}
            onPress={() => setSelectedLeague('ncaab')}
          >
            <Text style={[styles.tabText, selectedLeague === 'ncaab' && styles.tabTextActive]}>
              CBB
            </Text>
          </TouchableOpacity>
        </View>

        {data && data.picks.length > 0 && (
          <View style={styles.picksContainer}>
            {data.picks.map((pick) => (
              <View key={pick.gameId} style={{ marginBottom: 16 }}>
                <PickCard pick={pick} />
              </View>
            ))}
          </View>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Powered by Monte Carlo simulations with real-time odds and team statistics
          </Text>
          <Text style={styles.footerText}>
            Gamble responsibly. These are insights, not guarantees.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0e1a',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 8,
  },
  title: {
    fontSize: 40,
    fontWeight: '900',
    color: '#14b8a6',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#9ca3af',
  },
  tabs: {
    flexDirection: 'row',
    marginBottom: 24,
    justifyContent: 'center',
  },
  tab: {
    backgroundColor: '#1f2937',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  tabActive: {
    backgroundColor: '#14b8a6',
  },
  tabText: {
    color: '#9ca3af',
    fontWeight: '600',
    fontSize: 16,
  },
  tabTextActive: {
    color: '#0a0e1a',
  },
  picksContainer: {
    paddingBottom: 16,
  },
  footer: {
    marginTop: 48,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#4b5563',
    textAlign: 'center',
    marginVertical: 4,
  },
});
