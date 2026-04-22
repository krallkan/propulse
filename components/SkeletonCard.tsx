import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../constants/theme';

function SkeletonBox({ width, height, style }: { width?: number | string; height: number; style?: any }) {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.7, duration: 800, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.3, duration: 800, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[{ width: width ?? '100%', height, backgroundColor: colors.surfaceHigh, borderRadius: radius.md, opacity }, style]}
    />
  );
}

export function MatchCardSkeleton() {
  return (
    <View style={styles.card}>
      <SkeletonBox height={10} width="40%" style={{ marginBottom: 12 }} />
      <View style={styles.row}>
        <View style={styles.team}>
          <SkeletonBox width={28} height={28} style={{ borderRadius: 14 }} />
          <SkeletonBox width="60%" height={14} />
        </View>
        <SkeletonBox width={48} height={28} />
        <View style={[styles.team, { justifyContent: 'flex-end' }]}>
          <SkeletonBox width="60%" height={14} />
          <SkeletonBox width={28} height={28} style={{ borderRadius: 14 }} />
        </View>
      </View>
    </View>
  );
}

export function StandingsRowSkeleton() {
  return (
    <View style={styles.standingRow}>
      <SkeletonBox width={24} height={14} />
      <SkeletonBox width={18} height={18} style={{ borderRadius: 9 }} />
      <SkeletonBox width="40%" height={14} />
      <SkeletonBox width={24} height={14} />
      <SkeletonBox width={24} height={14} />
      <SkeletonBox width={24} height={14} />
      <SkeletonBox width={24} height={14} />
      <SkeletonBox width={32} height={14} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    gap: 8,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  team: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  standingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: spacing.sm,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
});
