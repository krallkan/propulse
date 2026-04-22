import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, FlatList, SafeAreaView,
  ScrollView, StyleSheet, Text, View,
} from 'react-native';
import { MatchCard } from '../../components/MatchCard';
import { colors, spacing } from '../../constants/theme';
import { api, getTodayRange } from '../../services/football';
import { useFavoritesStore } from '../../store/favoritesStore';
import { COMPETITIONS } from '../../constants/competitions';

export default function FavoritesScreen() {
  const { teams, competitions } = useFavoritesStore();
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (teams.length === 0 && competitions.length === 0) return;
    setLoading(true);
    api.matches(getTodayRange())
      .then((d) => {
        const all: any[] = d.matches || [];
        const filtered = all.filter((m) =>
          teams.includes(m.homeTeam?.id) ||
          teams.includes(m.awayTeam?.id) ||
          competitions.includes(m.competition?.id)
        );
        setMatches(filtered);
      })
      .catch(console.warn)
      .finally(() => setLoading(false));
  }, [teams, competitions]);

  const favComps = COMPETITIONS.filter((c) => competitions.includes(c.id));

  return (
    <SafeAreaView style={styles.safe}>
      <Text style={styles.title}>Favorites</Text>

      {teams.length === 0 && competitions.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No favorites yet</Text>
          <Text style={styles.emptyText}>
            Star leagues from the Leagues tab{'\n'}or tap ⭐ on a team page to follow them.
          </Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {favComps.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Followed Leagues</Text>
              {favComps.map((c) => (
                <View key={c.id} style={styles.leagueRow}>
                  <Text style={styles.leagueFlag}>{c.flag}</Text>
                  <Text style={styles.leagueName}>{c.name}</Text>
                </View>
              ))}
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Today's Matches</Text>
            {loading ? (
              <ActivityIndicator color={colors.primary} />
            ) : matches.length === 0 ? (
              <Text style={styles.emptyText}>No matches today for your favorites.</Text>
            ) : (
              matches.map((m) => <MatchCard key={m.id} match={m} showCompetition />)
            )}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  title: {
    fontSize: 24,
    fontFamily: 'Lexend_800ExtraBold',
    color: colors.text,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    letterSpacing: -0.5,
  },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xl },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: colors.text, marginBottom: spacing.sm },
  emptyText: { fontSize: 14, color: colors.textDim, textAlign: 'center', lineHeight: 22 },
  content: { paddingHorizontal: spacing.md, paddingBottom: spacing.xl },
  section: { marginBottom: spacing.lg },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textDim,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  leagueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  leagueFlag: { fontSize: 20 },
  leagueName: { fontSize: 15, color: colors.text, fontWeight: '600' },
});
