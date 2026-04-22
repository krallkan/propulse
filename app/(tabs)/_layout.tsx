import { Tabs } from 'expo-router';
import { colors } from '../../constants/theme';
import { Text } from 'react-native';

function Icon({ emoji, focused }: { emoji: string; focused: boolean }) {
  return <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>{emoji}</Text>;
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 8,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textDim,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Live', tabBarIcon: ({ focused }) => <Icon emoji="⚡" focused={focused} /> }} />
      <Tabs.Screen name="leagues" options={{ title: 'Leagues', tabBarIcon: ({ focused }) => <Icon emoji="🏆" focused={focused} /> }} />
      <Tabs.Screen name="standings" options={{ title: 'Table', tabBarIcon: ({ focused }) => <Icon emoji="📊" focused={focused} /> }} />
      <Tabs.Screen name="search" options={{ title: 'Search', tabBarIcon: ({ focused }) => <Icon emoji="🔍" focused={focused} /> }} />
      <Tabs.Screen name="favorites" options={{ title: 'Stars', tabBarIcon: ({ focused }) => <Icon emoji="⭐" focused={focused} /> }} />
    </Tabs>
  );
}
