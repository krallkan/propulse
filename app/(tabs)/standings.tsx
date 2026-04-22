import React, { useEffect, useState } from 'react';
import {
  SafeAreaView, ScrollView, StyleSheet,
  Text, TouchableOpacity, View,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { StandingsTable } from '../../components/StandingsTable';
import { ErrorView } from '../../components/ErrorView';
import { StandingsRowSkeleton } from '../../components/SkeletonCard';
import { colors, spacing } from '../../constants/theme';
import { api } from '../../services/football';
import { COMPETITIONS } from '../../constants/competitions';
import { getCached, setCached } from '../../store/cacheStore';

export default function StandingsScreen() {
  const params = useLocalSearchParams<{ competitionId?: string }>();
  const [selectedId, setSelectedId] = useState<number>(
    params.competitionId ? Number(params.competitionId) : 2021
  );
  const [standings, setStandings] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const selectedComp = COMPETITIONS.find((c) => c.id === selectedId);

  const load = async (id: number) => {
    setLoading(true);
    setError('');
    try {
      const key = `standings_${id}`;
      const cached = await getCached<any[]>(key);
      if (cached) { setStandings(cached); setLoading(false); }

      const d = await api.standings(id);
      const table = d.standings?.find((s: any) => s.type === 'TOTAL')?.table || [];
      setStandings(table);
      await setCached(key, table);
    } catch (e: any) {
      if (standings.length === 0) setError(e.message || 'Could not load standings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(selectedId); }, [selectedId]);

  return (
    <SafeAreaView style={styles.safe}>
      <Text style={styles.title}>Standings</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.picker}>
        {COMPETITIONS.filter((c) => !['WC', 'EC', 'CLI'].includes(c.code)).map((c) => (
          <TouchableOpacity
            key={c.id}
            style={[styles.chip, selectedId === c.id && styles.chipActive]}
            onPress={() => setSelectedId(c.id)}
          >
            <Text style={[styles.chipText, selectedId === c.id && styles.chipTextActive]}>
              {c.flag} {c.code}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.compName}>{selectedComp?.name}</Text>

      <ScrollView contentContainerStyle={styles.content}>
        {loading && standings.length === 0 ? (
          <View style={{ borderRadius: 8, overflow: 'hidden', borderWidth: 1, borderColor: colors.border }}>
            {[...Array(10)].map((_, i) => <StandingsRowSkeleton key={i} />)}
          </View>
        ) : error ? (
          <ErrorView message={error} onRetry={() => load(selectedId)} />
        ) : (
          <StandingsTable standings={standings} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  title: { fontSize: 24, fontFamily: 'Lexend_800ExtraBold', color: colors.text, paddingHorizontal: spacing.md, paddingVertical: spacing.md, letterSpacing: -0.5 },
  picker: { paddingHorizontal: spacing.md, gap: spacing.sm, paddingBottom: spacing.sm },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, color: colors.textMuted, fontWeight: '600' },
  chipTextActive: { color: '#131313' },
  compName: { fontSize: 14, color: colors.textDim, paddingHorizontal: spacing.md, paddingBottom: spacing.sm, fontWeight: '500' },
  content: { paddingHorizontal: spacing.md, paddingBottom: spacing.xl },
});
