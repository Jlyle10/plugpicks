import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { DailyPick } from '../types';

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
      ? '#14b8a6'
      : bestBet.confidence >= 65
      ? '#ec4899'
      : '#a855f7';

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardHeaderLeft}>
          <Text style={styles.leagueText}>{league.toUpperCase()}</Text>
          <Text style={styles.dateText}>
            {formattedDate} • {formattedTime}
          </Text>
        </View>
        <View style={[styles.confidenceBadge, { backgroundColor: confidenceColor }]}>
          <Text style={styles.confidenceText}>↗ {bestBet.confidence}%</Text>
        </View>
      </View>

      <View style={styles.teamsContainer}>
        <Text style={styles.teamText}>{awayTeam}</Text>
        <Text style={styles.atText}>@</Text>
        <Text style={styles.teamText}>{homeTeam}</Text>
      </View>

      <View style={styles.bestBetContainer}>
        <Text style={styles.bestBetLabel}>BEST BET</Text>
        <Text style={styles.bestBetDescription}>{bestBet.description}</Text>
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Home Win</Text>
          <Text style={styles.statValue}>
            {Math.round(simulation.homeWinPct * 100)}%
          </Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Home Cover</Text>
          <Text style={styles.statValue}>
            {Math.round(simulation.homeCoverPct * 100)}%
          </Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Over</Text>
          <Text style={styles.statValue}>
            {Math.round(simulation.overPct * 100)}%
          </Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Under</Text>
          <Text style={styles.statValue}>
            {Math.round(simulation.underPct * 100)}%
          </Text>
        </View>
      </View>

      <Text style={styles.simsText}>
        {simulation.sims.toLocaleString()} simulations
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1f2937',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#374151',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  cardHeaderLeft: {
    flex: 1,
  },
  leagueText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#14b8a6',
    letterSpacing: 1,
  },
  dateText: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 4,
  },
  confidenceBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  confidenceText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  teamsContainer: {
    marginBottom: 16,
  },
  teamText: {
    fontSize: 14,
    color: '#d1d5db',
    marginVertical: 2,
  },
  atText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
    marginVertical: 2,
  },
  bestBetContainer: {
    backgroundColor: 'rgba(20, 184, 166, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(20, 184, 166, 0.3)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  bestBetLabel: {
    fontSize: 11,
    color: '#9ca3af',
    letterSpacing: 1,
    marginBottom: 4,
  },
  bestBetDescription: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
    marginHorizontal: -6,
  },
  statBox: {
    backgroundColor: 'rgba(31, 41, 55, 0.5)',
    borderRadius: 8,
    padding: 10,
    flex: 1,
    minWidth: '45%',
    margin: 6,
  },
  statLabel: {
    fontSize: 12,
    color: '#9ca3af',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
  },
  simsText: {
    fontSize: 11,
    color: '#6b7280',
    textAlign: 'center',
  },
});
