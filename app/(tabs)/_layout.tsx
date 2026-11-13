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
        tabBarActiveTintColor: colors.black,
        tabBarInactiveTintColor: colors.gray,
        tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.border },
        tabBarLabelStyle: { fontWeight: '600' },
      }}>
      {/* Under RTL the first tab is the rightmost one, so profile (last) sits on the far left. */}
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
          // the "action button": a raised black circle
          tabBarIcon: () => (
            <View
              style={{
                width: 58,
                height: 58,
                borderRadius: 29,
                backgroundColor: colors.black,
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 18,
                borderWidth: 4,
                borderColor: colors.white,
                shadowColor: '#000',
                shadowOpacity: 0.25,
                shadowRadius: 6,
                shadowOffset: { width: 0, height: 3 },
              }}>
              <SymbolView name={{ ios: 'figure.strengthtraining.traditional', android: 'fitness_center', web: 'fitness_center' }} tintColor={colors.white} size={28} />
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
