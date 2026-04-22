import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, Image, SafeAreaView,
  ScrollView, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { LiveBadge } from '../../components/LiveBadge';
import { colors, radius, spacing } from '../../constants/theme';
import { api, formatMatchTime, isLive } from '../../services/football';

export default function MatchDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [match, setMatch] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const fetch = () =>
      api.match(Number(id))
        .then(setMatch)
        .catch(console.warn)
        .finally(() => setLoading(false));

    fetch();
    const interval = isLive(match?.status) ? setInterval(fetch, 30000) : null;
    return () => { if (interval) clearInterval(interval); };
  }, [id]);

  if (loading) return (
    <SafeAreaView style={styles.safe}>
      <ActivityIndicator color={colors.primary} style={{ flex: 1 }} />
    </SafeAreaView>
  );

  if (!match) return (
    <SafeAreaView style={styles.safe}>
      <Text style={styles.error}>Match not found</Text>
    </SafeAreaView>
  );

  const live = isLive(match.status);
  const goals = match.goals || [];
  const bookings = match.bookings || [];
  const home = match.homeTeam;
  const away = match.awayTeam;
  const score = match.score;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView>
        {/* Header */}
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        {/* Competition */}
        <Text style={styles.competition}>{match.competition?.name} · Matchday {match.matchday}</Text>

        {/* Score block */}
        <View style={[styles.scoreBlock, live && styles.scoreBlockLive]}>
          <View style={styles.teamBlock}>
            {home?.crest && <Image source={{ uri: home.crest }} style={styles.crestLg} />}
            <Text style={styles.teamNameLg}>{home?.shortName || home?.name}</Text>
          </View>

          <View style={styles.centerBlock}>
            {live && <LiveBadge minute={match.minute} />}
            <Text style={[styles.scoreLg, live && { color: colors.primary }]}>
              {score?.fullTime?.home ?? score?.halfTime?.home ?? '-'}
              {'  '}–{'  '}
              {score?.fullTime?.away ?? score?.halfTime?.away ?? '-'}
            </Text>
            {!live && <Text style={styles.ftLabel}>{formatMatchTime(match)}</Text>}
          </View>

          <View style={[styles.teamBlock, styles.teamRight]}>
            {away?.crest && <Image source={{ uri: away.crest }} style={styles.crestLg} />}
            <Text style={styles.teamNameLg}>{away?.shortName || away?.name}</Text>
          </View>
        </View>

        {/* Goals */}
        {goals.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Goals</Text>
            {goals.map((g: any, i: number) => {
              const isHome = g.team?.id === home?.id;
              return (
                <View key={i} style={[styles.eventRow, isHome ? styles.eventHome : styles.eventAway]}>
                  <Text style={styles.eventMinute}>{g.minute}'</Text>
                  <Text style={styles.eventIcon}>⚽</Text>
                  <Text style={styles.eventName}>{g.scorer?.name}</Text>
                  {g.assist?.name && <Text style={styles.eventAssist}> ({g.assist.name})</Text>}
                </View>
              );
            })}
          </View>
        )}

        {/* Bookings */}
        {bookings.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Cards</Text>
            {bookings.map((b: any, i: number) => {
              const isHome = b.team?.id === home?.id;
              const isRed = b.card === 'RED_CARD' || b.card === 'YELLOW_RED_CARD';
              return (
                <View key={i} style={[styles.eventRow, isHome ? styles.eventHome : styles.eventAway]}>
                  <Text style={styles.eventMinute}>{b.minute}'</Text>
                  <Text style={styles.eventIcon}>{isRed ? '🟥' : '🟨'}</Text>
                  <Text style={styles.eventName}>{b.player?.name}</Text>
                </View>
              );
            })}
          </View>
        )}

        {/* Match info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Match Info</Text>
          <View style={styles.infoGrid}>
            <InfoRow label="Date" value={new Date(match.utcDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} />
            <InfoRow label="Time" value={new Date(match.utcDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} />
            <InfoRow label="Referee" value={match.referees?.[0]?.name || '—'} />
            <InfoRow label="Venue" value={match.venue || '—'} />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={infoStyles.row}>
      <Text style={infoStyles.label}>{label}</Text>
      <Text style={infoStyles.value}>{value}</Text>
    </View>
  );
}

const infoStyles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  label: { fontSize: 13, color: colors.textDim },
  value: { fontSize: 13, color: colors.text, fontWeight: '600' },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  backBtn: { padding: spacing.md },
  backText: { color: colors.primary, fontSize: 15, fontWeight: '600' },
  competition: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.textDim,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: spacing.md,
  },
  scoreBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.md,
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  scoreBlockLive: { borderColor: colors.primary, borderLeftWidth: 3 },
  teamBlock: { flex: 1, alignItems: 'center', gap: spacing.sm },
  teamRight: {},
  crestLg: { width: 52, height: 52, resizeMode: 'contain' },
  teamNameLg: { fontSize: 13, fontWeight: '700', color: colors.text, textAlign: 'center' },
  centerBlock: { alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md },
  scoreLg: {
    fontSize: 42,
    fontFamily: 'Lexend_800ExtraBold',
    color: colors.text,
    letterSpacing: -2,
  },
  ftLabel: { fontSize: 12, color: colors.textDim, fontWeight: '700', letterSpacing: 0.5 },
  section: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textDim,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  eventRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, gap: 6 },
  eventHome: { justifyContent: 'flex-start' },
  eventAway: { justifyContent: 'flex-end', flexDirection: 'row-reverse' },
  eventMinute: { fontSize: 12, color: colors.textDim, fontWeight: '700', width: 30 },
  eventIcon: { fontSize: 14 },
  eventName: { fontSize: 13, color: colors.text, fontWeight: '600' },
  eventAssist: { fontSize: 12, color: colors.textDim },
  infoGrid: {},
  error: { color: colors.error, textAlign: 'center', margin: 40 },
});
