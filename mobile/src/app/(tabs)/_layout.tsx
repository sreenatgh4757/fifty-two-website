import { router, Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/Icon';
import { selectCount, useOrder } from '@/store/order';
import { color, font } from '@/theme';

function icon(name: IconName) {
  return function TabIcon({ color: c }: { color: unknown }) {
    return <Icon name={name} size={24} color={String(c)} />;
  };
}

export default function TabsLayout() {
  const count = useOrder(selectCount);
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: color.copper,
        tabBarInactiveTintColor: color.ink3,
        tabBarLabelStyle: { fontFamily: font.medium, fontSize: 11, lineHeight: 15 },
        tabBarStyle: { backgroundColor: 'rgba(255,255,255,0.97)', borderTopColor: color.line, height: 66 + insets.bottom, paddingTop: 6, paddingBottom: Math.max(insets.bottom, 8) },
        tabBarBadgeStyle: { backgroundColor: color.copper, color: '#fff', fontFamily: font.bold, fontSize: 11 },
        sceneStyle: { backgroundColor: color.bg },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon('home') }} />
      <Tabs.Screen name="menu" options={{ title: 'Menu', tabBarIcon: icon('menu') }} />
      <Tabs.Screen name="order" options={{ title: 'Order', tabBarIcon: icon('bag'), tabBarBadge: count || undefined, tabBarAccessibilityLabel: count ? `Order, ${count} items` : 'Order' }} />
      {/* The story is full screen with no tab bar, so this tab opens it as its own route. */}
      <Tabs.Screen
        name="story-tab"
        options={{ title: 'Story', tabBarIcon: icon('story') }}
        listeners={{ tabPress: e => { e.preventDefault(); router.push('/story'); } }}
      />
      <Tabs.Screen name="visit" options={{ title: 'Find us', tabBarIcon: icon('pin') }} />
    </Tabs>
  );
}
