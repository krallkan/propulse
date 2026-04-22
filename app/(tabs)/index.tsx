import NetInfo from '@react-native-community/netinfo';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList, RefreshControl, SafeAreaView,
  StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { ErrorView } from '../../components/ErrorView';
import { MatchCard } from '../../components/MatchCard';
import { MatchCardSkeleton } from '../../components/SkeletonCard';
import { colors, spacing } from '../../constants/theme';
import { api, getTodayRange, isLive } from '../../services/football';
import { registerForPushNotifications } from '../../services/notifications';
import { getCached, getStale, setCached } from '../../store/cacheStore';

const CACHE_KEY = 'today_matches';

export default function HomeScreen() {
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [offline, setOffline] = useState(false);
  const [tab, setTab] = useState<'live' | 'today' | 'upcoming'>('live');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    registerForPushNotifications().catch(() => {});
    const unsub = NetInfo.addEventListener((s) => setOffline(!s.isConnected));
    return () => unsub();
  }, []);

  const fetchMatches = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const cached = await getCached<any[]>(CACHE_KEY);
      if (cached) { setMatches(cached); setLoading(false); }

      const data = await api.matches(getTodayRange());
      const list = data.matches || [];
      setMatches(list);
      await setCached(CACHE_KEY, list);
    } catch (e: any) {
      const stale = await getStale<any[]>(CACHE_KEY);
      if (stale) {
        setMatches(stale);
        setOffline(true);
      } else {
        setError(e.message || 'Failed to load matches.');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchMatches();
    intervalRef.current = setInterval(() => fetchMatches(true), 30000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [fetchMatches]);

  const live = matches.filter((m) => isLive(m.status));
  const finished = matches.filter((m) => m.status === 'FINISHED');
  const upcoming = matches.filter((m) => m.status === 'SCHEDULED' || m.status === 'TIMED');
  const displayed = tab === 'live' ? live : tab === 'today' ? finished : upcoming;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.logo}>ProPulse</Text>
        {offline && <Text style={styles.offlineBadge}>Offline</Text>}
      </View>

      <View style={styles.tabs}>
        {([
          { key: 'live', label: '⚡ Live', count: live.length },
          { key: 'today', label: 'Finished', count: finished.length },
          { key: 'upcoming', label: 'Upcoming', count: upcoming.length },
        ] as const).map(({ key, label, count }) => (
          <TouchableOpacity
            key={key}
            style={[styles.tab, tab === key && styles.tabActive]}
            onPress={() => setTab(key)}
          >
            <Text style={[styles.tabText, tab === key && styles.tabTextActive]}>
              {label}{count > 0 ? ` ${count}` : ''}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={{ paddingHorizontal: spacing.md }}>
          {[1, 2, 3, 4].map((i) => <MatchCardSkeleton key={i} />)}
        </View>
      ) : error ? (
        <ErrorView message={error} onRetry={() => fetchMatches()} />
      ) : displayed.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>
            {tab === 'live' ? 'No live matches right now' : tab === 'today' ? 'No finished matches today' : 'No upcoming matches today'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={displayed}
          keyExtractor={(m) => String(m.id)}
          renderItem={({ item }) => <MatchCard match={item} showCompetition />}
          contentContainerStyle={styles.list}
          removeClippedSubviews
          maxToRenderPerBatch={10}
          windowSize={5}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => { setRefreshing(true); fetchMatches(); }}
              tintColor={colors.primary}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: 10,
  },
  logo: { fontSize: 24, fontFamily: 'Lexend_800ExtraBold', color: colors.primary, letterSpacing: -0.5 },
  offlineBadge: {
    fontSize: 11, fontWeight: '700', color: '#131313',
    backgroundColor: colors.error, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999,
  },
  tabs: { flexDirection: 'row', paddingHorizontal: spacing.md, gap: spacing.sm, marginBottom: spacing.md },
  tab: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  tabActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  tabText: { fontSize: 13, color: colors.textMuted, fontWeight: '600' },
  tabTextActive: { color: '#131313' },
  list: { paddingHorizontal: spacing.md, paddingBottom: spacing.xl },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { color: colors.textDim, fontSize: 15 },
});
