import { Tabs } from 'expo-router';
import { SymbolView, SymbolViewProps } from 'expo-symbols';
import { View } from 'react-native';

import { he } from '@/src/strings/he';
import { colors } from '@/src/theme';

function icon(name: SymbolViewProps['name']) {
  return function TabIcon({ color }: { color: unknown }) {
    return <SymbolView name={name} tintColor={String(color)} size={24} />;
  };
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primaryText,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarLabelStyle: { fontWeight: '600' },
      }}>
      {/* Under RTL the first tab is the rightmost one, so profile (last) sits on the far left.
          Five tabs: ready plans and the user's own programs (the one beside the workout button), the workout button in the middle, then history and profile. */}
      <Tabs.Screen
        name="plans"
        options={{
          title: he.tabs.plans,
          tabBarIcon: icon({ ios: 'books.vertical', android: 'library_books', web: 'library_books' }),
        }}
      />
      <Tabs.Screen
        name="programs"
        options={{
          title: he.tabs.programs,
          tabBarIcon: icon({ ios: 'list.bullet.clipboard', android: 'list', web: 'list' }),
        }}
      />
      <Tabs.Screen
        name="workout"
        options={{
          title: he.tabs.workout,
          // the "action button": a raised lime circle with a soft glow
          tabBarIcon: () => (
            <View
              style={{
                width: 60,
                height: 60,
                borderRadius: 30,
                backgroundColor: colors.primary,
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 18,
                borderWidth: 4,
                borderColor: colors.bg,
                shadowColor: colors.primary,
                shadowOpacity: 0.45,
                shadowRadius: 10,
                shadowOffset: { width: 0, height: 0 },
              }}>
              <SymbolView name={{ ios: 'figure.strengthtraining.traditional', android: 'fitness_center', web: 'fitness_center' }} tintColor={colors.onPrimary} size={28} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: he.tabs.history,
          tabBarIcon: icon({ ios: 'clock.arrow.circlepath', android: 'history', web: 'history' }),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: he.tabs.profile,
          tabBarIcon: icon({ ios: 'person.crop.circle', android: 'person', web: 'person' }),
        }}
      />
    </Tabs>
  );
}
