import { useFonts, Lexend_700Bold, Lexend_800ExtraBold, Lexend_600SemiBold } from '@expo-google-fonts/lexend';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { SplashScreen, Stack } from 'expo-router';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { useFavoritesStore } from '../store/favoritesStore';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const loadFavorites = useFavoritesStore((s) => s.load);

  const [fontsLoaded] = useFonts({
    Lexend_600SemiBold,
    Lexend_700Bold,
    Lexend_800ExtraBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
      loadFavorites();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#131313' } }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="match/[id]" options={{ headerShown: false, presentation: 'card' }} />
        <Stack.Screen name="team/[id]" options={{ headerShown: false, presentation: 'card' }} />
      </Stack>
    </>
  );
}
