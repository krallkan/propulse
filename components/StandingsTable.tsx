import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, radius, spacing } from '../constants/theme';

interface Props {
  standings: any[];
}

export function StandingsTable({ standings }: Props) {
  const router = useRouter();

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.col, styles.pos]}>#</Text>
        <Text style={[styles.col, { flex: 1 }]}>Team</Text>
        <Text style={styles.col}>P</Text>
        <Text style={styles.col}>W</Text>
        <Text style={styles.col}>D</Text>
        <Text style={styles.col}>L</Text>
        <Text style={styles.col}>GD</Text>
        <Text style={[styles.col, styles.pts]}>Pts</Text>
      </View>

      {standings.map((row: any, idx: number) => (
        <TouchableOpacity
          key={row.team.id}
          style={[styles.row, idx % 2 === 0 && styles.rowAlt]}
          onPress={() => router.push(`/team/${row.team.id}`)}
          activeOpacity={0.7}
        >
          <Text style={[styles.col, styles.pos, idx < 4 && styles.ucl, idx >= standings.length - 3 && styles.rel]}>
            {row.position}
          </Text>
          <View style={[styles.col, { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 }]}>
            {row.team.crest ? (
              <Image source={{ uri: row.team.crest }} style={styles.crest} />
            ) : null}
            <Text style={styles.teamName} numberOfLines={1}>{row.team.shortName || row.team.name}</Text>
          </View>
          <Text style={styles.col}>{row.playedGames}</Text>
          <Text style={styles.col}>{row.won}</Text>
          <Text style={styles.col}>{row.draw}</Text>
          <Text style={styles.col}>{row.lost}</Text>
          <Text style={styles.col}>{row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}</Text>
          <Text style={[styles.col, styles.pts, styles.ptsValue]}>{row.points}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { borderRadius: radius.lg, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceHigh,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: spacing.sm,
    backgroundColor: colors.surface,
  },
  rowAlt: { backgroundColor: '#1e1d1d' },
  col: {
    width: 28,
    textAlign: 'center',
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: '500',
  },
  pos: { width: 24, color: colors.textDim },
  pts: { width: 32 },
  ptsValue: { color: colors.primary, fontWeight: '800', fontSize: 14 },
  teamName: { fontSize: 13, color: colors.text, fontWeight: '600', flex: 1 },
  crest: { width: 18, height: 18, resizeMode: 'contain' },
  ucl: { color: colors.primary },
  rel: { color: colors.error },
});
