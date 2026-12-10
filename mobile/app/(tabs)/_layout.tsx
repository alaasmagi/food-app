import { Tabs } from 'expo-router';

import { Icon, IconName } from '@/components/design-system/icons/Icon';
import { AppTopBar } from '@/components/layout/AppTopBar';
import { colors, fonts, typography } from '@/theme/tokens';

/** Authenticated tab shell: Dashboard, Map, Wheel, Settings. */
function tabIcon(name: IconName) {
  return ({ color, size }: { color: string; size: number }) => (
    <Icon name={name} color={color} size={size} />
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        header: () => <AppTopBar />,
        sceneStyle: { backgroundColor: colors.surfaceApp },
        tabBarActiveTintColor: colors.accent9,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surfaceRaised,
          borderTopColor: colors.borderSubtle,
        },
        tabBarLabelStyle: {
          fontFamily: fonts.bodyMedium,
          fontSize: typography.size['2xs'],
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Dashboard', tabBarIcon: tabIcon('home') }}
      />
      <Tabs.Screen
        name="map"
        options={{ title: 'Map', tabBarIcon: tabIcon('map-pin') }}
      />
      <Tabs.Screen
        name="wheel"
        options={{ title: 'Wheel', tabBarIcon: tabIcon('pie-chart') }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: 'Settings', tabBarIcon: tabIcon('settings') }}
      />
    </Tabs>
  );
}
