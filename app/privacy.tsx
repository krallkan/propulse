import { useRouter } from 'expo-router';
import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, spacing } from '../constants/theme';

export default function PrivacyScreen() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.safe}>
      <TouchableOpacity onPress={() => router.back()} style={{ padding: spacing.md }}>
        <Text style={styles.back}>← Back</Text>
      </TouchableOpacity>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Privacy Policy</Text>
        <Text style={styles.date}>Last updated: April 2026</Text>

        {[
          ['Data Collection', 'ProPulse does not collect, store, or share any personally identifiable information. The app displays publicly available sports data from third-party APIs.'],
          ['Data Storage', 'Match data and standings are cached locally on your device to enable offline viewing. This cache is stored in your device\'s local storage and is never transmitted.'],
          ['Favorites', 'Your favorite teams and competitions are stored locally on your device using AsyncStorage. This data never leaves your device.'],
          ['Push Notifications', 'If you grant notification permission, we use Expo\'s notification service to send match alerts. No personal data is associated with these notifications.'],
          ['Third-Party APIs', 'Match data is provided by football-data.org. Their privacy policy applies to data provided by their service.'],
          ['Children\'s Privacy', 'ProPulse does not knowingly collect data from children under 13.'],
          ['Contact', 'For privacy questions, contact: taskinekiz@msn.com'],
        ].map(([heading, body]) => (
          <View key={heading} style={styles.section}>
            <Text style={styles.heading}>{heading}</Text>
            <Text style={styles.body}>{body}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  back: { color: colors.primary, fontSize: 15, fontWeight: '600' },
  content: { paddingHorizontal: spacing.md, paddingBottom: spacing.xl },
  title: { fontSize: 24, fontFamily: 'Lexend_800ExtraBold', color: colors.text, marginBottom: 4, letterSpacing: -0.5 },
  date: { fontSize: 13, color: colors.textDim, marginBottom: spacing.lg },
  section: { marginBottom: spacing.lg },
  heading: { fontSize: 15, fontWeight: '700', color: colors.text, marginBottom: spacing.sm, fontFamily: 'Lexend_700Bold' },
  body: { fontSize: 14, color: colors.textMuted, lineHeight: 22 },
});
