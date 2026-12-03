import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { getUserStats, UserStatsDto } from '../api/excusesApi';
import { COLORS, FONTS } from '../theme/theme';

interface StatsScreenProps {
  refreshKey?: number;
}

export function StatsScreen({ refreshKey = 0 }: StatsScreenProps) {
  const [stats, setStats] = useState<UserStatsDto | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const loadStats = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const data = await getUserStats();
      setStats(data);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load statistics.';
      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats, refreshKey]);

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}>
      <Text style={styles.mainHeading}>YOUR STATISTICS</Text>

      <View style={styles.outerBox}>
        {isLoading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color="#1E1E1E" />
          </View>
        ) : errorMessage ? (
          <View style={styles.centerBox}>
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : !stats ? (
          <View style={styles.centerBox}>
            <Text style={styles.emptyText}>No statistics available yet.</Text>
          </View>
        ) : (
          <View style={styles.sectionsColumn}>
            <View style={styles.gridRow}>
              <View style={styles.statTile}>
                <Text style={styles.tileLabel}>GENERATED</Text>
                <Text style={styles.tileValue}>{stats.totalGenerated}</Text>
              </View>

              <View style={styles.statTile}>
                <Text style={styles.tileLabel}>SAVED</Text>
                <Text style={styles.tileValue}>{stats.savedCount}</Text>
              </View>
            </View>

            <View style={styles.gridRow}>
              <View style={styles.statTile}>
                <Text style={styles.tileLabel}>CURRENT STREAK</Text>
                <Text style={styles.tileValue}>{stats.currentStreak}d</Text>
              </View>

              <View style={styles.statTile}>
                <Text style={styles.tileLabel}>LONGEST STREAK</Text>
                <Text style={styles.tileValue}>{stats.longestStreak}d</Text>
              </View>
            </View>

            <View style={styles.infoCard}>
              <Text style={styles.infoRowText}>
                Favorite recipient:{' '}
                <Text style={styles.boldText}>
                  {stats.favoriteRecipient ?? '—'}
                </Text>
              </Text>
              <Text style={styles.infoRowText}>
                Favorite absurdity:{' '}
                <Text style={styles.boldText}>
                  {stats.favoriteAbsurdityLevel ?? '—'}
                </Text>
              </Text>
              <Text style={styles.infoRowText}>
                Absurdity score:{' '}
                <Text style={styles.boldText}>
                  {stats.absurdityScorePercent}%
                </Text>
              </Text>
              <Text style={styles.infoRowText}>
                Submissions:{' '}
                <Text style={styles.boldText}>
                  {stats.approvedSubmissionsCount} approved /{' '}
                  {stats.pendingSubmissionsCount} pending (
                  {stats.approvalRatePercent}% approval)
                </Text>
              </Text>
              {stats.lastActiveDate ? (
                <Text style={styles.infoRowText}>
                  Last active:{' '}
                  <Text style={styles.boldText}>{stats.lastActiveDate}</Text>
                </Text>
              ) : null}
            </View>

            {stats.recipientBreakdown.length > 0 && (
              <View style={styles.breakdownBlock}>
                <Text style={styles.sectionTitle}>RECIPIENT BREAKDOWN</Text>
                {stats.recipientBreakdown.map((item) => (
                  <View key={item.id} style={styles.breakdownRow}>
                    <Text style={styles.breakdownLabel}>{item.label}</Text>
                    <Text style={styles.breakdownValue}>
                      {item.count} ({item.percentage}%)
                    </Text>
                  </View>
                ))}
              </View>
            )}

            {stats.absurdityBreakdown.length > 0 && (
              <View style={styles.breakdownBlock}>
                <Text style={styles.sectionTitle}>ABSURDITY BREAKDOWN</Text>
                {stats.absurdityBreakdown.map((item) => (
                  <View key={item.id} style={styles.breakdownRow}>
                    <Text style={styles.breakdownLabel}>{item.label}</Text>
                    <Text style={styles.breakdownValue}>
                      {item.count} ({item.percentage}%)
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 14,
  },
  mainHeading: {
    fontFamily: FONTS.bold,
    fontSize: 20,
    color: COLORS.text ?? '#1E1E1E',
    textAlign: 'center',
  },
  outerBox: {
    borderRadius: 20,
    borderWidth: 3,
    borderColor: '#1E1E1E',
    backgroundColor: COLORS.surface ?? '#F9F5EF',
    padding: 12,
    minHeight: 260,
    justifyContent: 'center',
  },
  centerBox: {
    paddingVertical: 36,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionsColumn: {
    gap: 10,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statTile: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#1E1E1E',
    backgroundColor: '#BEDFF6',
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  tileLabel: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: COLORS.text ?? '#1E1E1E',
    textAlign: 'center',
  },
  tileValue: {
    fontFamily: FONTS.bold,
    fontSize: 22,
    color: COLORS.text ?? '#1E1E1E',
    textAlign: 'center',
  },
  infoCard: {
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#1E1E1E',
    backgroundColor: '#BEDFF6',
    padding: 12,
    gap: 4,
  },
  infoRowText: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.text ?? '#1E1E1E',
  },
  boldText: {
    fontFamily: FONTS.bold,
  },
  breakdownBlock: {
    gap: 6,
  },
  sectionTitle: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.text ?? '#1E1E1E',
    marginTop: 2,
  },
  breakdownRow: {
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#1E1E1E',
    backgroundColor: '#BEDFF6',
    paddingVertical: 8,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  breakdownLabel: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.text ?? '#1E1E1E',
  },
  breakdownValue: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.text ?? '#1E1E1E',
  },
  emptyText: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.mutedText ?? '#555555',
    textAlign: 'center',
  },
  errorText: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: '#B00020',
    textAlign: 'center',
  },
});