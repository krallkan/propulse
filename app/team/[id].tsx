import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, Image, SafeAreaView,
  ScrollView, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { MatchCard } from '../../components/MatchCard';
import { colors, radius, spacing } from '../../constants/theme';
import { api } from '../../services/football';
import { useFavoritesStore } from '../../store/favoritesStore';

export default function TeamScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [team, setTeam] = useState<any>(null);
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { isTeamFav, toggleTeam } = useFavoritesStore();

  useEffect(() => {
    if (!id) return;
    const teamId = Number(id);
    Promise.all([api.team(teamId), api.teamMatches(teamId)])
      .then(([t, m]) => {
        setTeam(t);
        setMatches((m.matches || []).slice(-10));
      })
      .catch(console.warn)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <SafeAreaView style={styles.safe}>
      <ActivityIndicator color={colors.primary} style={{ flex: 1 }} />
    </SafeAreaView>
  );

  if (!team) return null;

  const isFav = isTeamFav(Number(id));

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => toggleTeam(Number(id))} hitSlop={12}>
            <Text style={{ fontSize: 24 }}>{isFav ? '⭐' : '☆'}</Text>
          </TouchableOpacity>
        </View>

        {/* Team Hero */}
        <View style={styles.hero}>
          {team.crest ? (
            <Image source={{ uri: team.crest }} style={styles.crest} />
          ) : null}
          <Text style={styles.teamName}>{team.name}</Text>
          <Text style={styles.teamMeta}>{team.area?.name} · Founded {team.founded}</Text>
          {team.venue && <Text style={styles.teamMeta}>🏟 {team.venue}</Text>}
        </View>

        {/* Squad */}
        {team.squad && team.squad.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Squad</Text>
            {team.squad.map((p: any) => (
              <View key={p.id} style={styles.playerRow}>
                <Text style={styles.playerNum}>{p.shirtNumber ?? '—'}</Text>
                <View style={styles.playerInfo}>
                  <Text style={styles.playerName}>{p.name}</Text>
                  <Text style={styles.playerPos}>{p.position || '—'}</Text>
                </View>
                <Text style={styles.playerNat}>{p.nationality}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Recent matches */}
        {matches.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Matches</Text>
            {matches.map((m) => <MatchCard key={m.id} match={m} showCompetition />)}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
  },
  backText: { color: colors.primary, fontSize: 15, fontWeight: '600' },
  hero: {
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.lg,
    gap: spacing.sm,
  },
  crest: { width: 80, height: 80, resizeMode: 'contain' },
  teamName: {
    fontSize: 26,
    fontFamily: 'Lexend_800ExtraBold',
    color: colors.text,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  teamMeta: { fontSize: 13, color: colors.textDim },
  section: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textDim,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  playerNum: {
    width: 28,
    textAlign: 'center',
    fontSize: 13,
    color: colors.primary,
    fontWeight: '800',
    fontFamily: 'Lexend_800ExtraBold',
  },
  playerInfo: { flex: 1 },
  playerName: { fontSize: 14, fontWeight: '600', color: colors.text },
  playerPos: { fontSize: 12, color: colors.textDim, marginTop: 2 },
  playerNat: { fontSize: 12, color: colors.textMuted },
});
