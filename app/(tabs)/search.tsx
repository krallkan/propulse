import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator, FlatList, SafeAreaView,
  StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { CachedImage } from '../../components/CachedImage';
import { colors, radius, spacing } from '../../constants/theme';
import { api } from '../../services/football';

export default function SearchScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const debounceRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const search = useCallback((text: string) => {
    setQuery(text);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (text.trim().length < 2) { setResults([]); return; }

    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const data = await api.searchTeams(text.trim());
        setResults(data.teams || []);
      } catch (e: any) {
        setError(e.message || 'Search failed.');
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 500);
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <Text style={styles.title}>Search</Text>

      <View style={styles.searchBar}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.input}
          placeholder="Search teams..."
          placeholderTextColor={colors.textDim}
          value={query}
          onChangeText={search}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => { setQuery(''); setResults([]); }}>
            <Text style={styles.clear}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {loading && <ActivityIndicator color={colors.primary} style={{ marginTop: 24 }} />}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!loading && query.length > 1 && results.length === 0 && !error && (
        <Text style={styles.noResults}>No teams found for "{query}"</Text>
      )}
      {!loading && query.length < 2 && (
        <View style={styles.hint}>
          <Text style={styles.hintText}>Type at least 2 characters to search teams</Text>
        </View>
      )}

      <FlatList
        data={results}
        keyExtractor={(t) => String(t.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => router.push(`/team/${item.id}`)}
            activeOpacity={0.75}
          >
            <CachedImage uri={item.crest} size={40} />
            <View style={styles.info}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.meta}>{item.area?.name}{item.founded ? ` · Founded ${item.founded}` : ''}</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  title: { fontSize: 24, fontFamily: 'Lexend_800ExtraBold', color: colors.text, paddingHorizontal: spacing.md, paddingVertical: spacing.md, letterSpacing: -0.5 },
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surface, borderRadius: radius.xl,
    borderWidth: 1, borderColor: colors.border,
    marginHorizontal: spacing.md, marginBottom: spacing.md,
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  searchIcon: { fontSize: 16 },
  input: { flex: 1, color: colors.text, fontSize: 15, fontFamily: 'Inter_400Regular' },
  clear: { color: colors.textDim, fontSize: 16, padding: 4 },
  list: { paddingHorizontal: spacing.md, paddingBottom: spacing.xl },
  card: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.sm,
  },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: '700', color: colors.text, fontFamily: 'Lexend_700Bold' },
  meta: { fontSize: 12, color: colors.textDim, marginTop: 2 },
  arrow: { color: colors.textDim, fontSize: 20 },
  error: { color: colors.error, textAlign: 'center', margin: spacing.md },
  noResults: { color: colors.textDim, textAlign: 'center', margin: spacing.lg },
  hint: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  hintText: { color: colors.textDim, fontSize: 14 },
});
