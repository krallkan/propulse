import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, FlatList, Image, SafeAreaView,
  StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { colors, radius, spacing } from '../../constants/theme';
import { api } from '../../services/football';
import { useFavoritesStore } from '../../store/favoritesStore';

export default function LeaguesScreen() {
  const router = useRouter();
  const [competitions, setCompetitions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { isCompFav, toggleCompetition } = useFavoritesStore();

  useEffect(() => {
    api.competitions()
      .then((d) => setCompetitions(d.competitions || []))
      .catch(console.warn)
      .finally(() => setLoading(false));
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <Text style={styles.title}>Leagues</Text>

      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={competitions}
          keyExtractor={(c) => String(c.id)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => router.push(`/standings?competitionId=${item.id}&name=${encodeURIComponent(item.name)}`)}
              activeOpacity={0.75}
            >
              <View style={styles.left}>
                {item.emblem ? (
                  <Image source={{ uri: item.emblem }} style={styles.emblem} />
                ) : (
                  <View style={styles.emblemPlaceholder} />
                )}
                <View>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.area}>{item.area?.name}</Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => toggleCompetition(item.id)} hitSlop={12}>
                <Text style={{ fontSize: 20 }}>{isCompFav(item.id) ? '⭐' : '☆'}</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          )}
        />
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
  list: { paddingHorizontal: spacing.md, paddingBottom: spacing.xl },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  emblem: { width: 36, height: 36, resizeMode: 'contain' },
  emblemPlaceholder: { width: 36, height: 36, backgroundColor: colors.surfaceHigh, borderRadius: radius.md },
  name: { fontSize: 15, fontWeight: '700', color: colors.text, fontFamily: 'Lexend_700Bold' },
  area: { fontSize: 12, color: colors.textDim, marginTop: 2 },
});
