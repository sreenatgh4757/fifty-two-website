import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Mark52 } from '@/components/Icon';
import { StatusPill } from '@/components/StatusPill';
import { T } from '@/components/T';
import { Tap } from '@/components/Tap';
import type { Status } from '@/lib/hours';
import { color, font, space } from '@/theme';

/** Floats over the film in white; becomes a solid white bar with the copper mark once the film scrolls away. */
export function HomeHeader({ scrollY, switchAt, status }: { scrollY: SharedValue<number>; switchAt: number; status: Status }) {
  const insets = useSafeAreaInsets();
  const solid = useAnimatedStyle(() => ({ opacity: interpolate(scrollY.value, [switchAt - 60, switchAt], [0, 1], Extrapolation.CLAMP) }));
  const clear = useAnimatedStyle(() => ({ opacity: interpolate(scrollY.value, [switchAt - 60, switchAt], [1, 0], Extrapolation.CLAMP) }));

  const row = (dark: boolean) => (
    <View style={[styles.row, { paddingTop: insets.top }]}>
      <View style={styles.brand} accessible accessibilityLabel="Fifty-Two">
        <Mark52 size={34} color={dark ? color.copper : '#FFF3E4'} />
        <T variant="label" tone={dark ? color.ink : '#FFF3E4'} style={styles.wordmark}>FIFTY-TWO</T>
      </View>
      <Tap onPress={() => router.navigate('/visit')} accessibilityRole="link" accessibilityHint="Opens opening hours">
        <StatusPill status={status} onDark={!dark} />
      </Tap>
    </View>
  );

  return (
    <View style={styles.wrap} pointerEvents="box-none">
      <Animated.View style={[StyleSheet.absoluteFill, styles.solidBg, solid]} pointerEvents="none" />
      <Animated.View style={clear} pointerEvents="box-none">{row(false)}</Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, solid]} pointerEvents="box-none">{row(true)}</Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10 },
  solidBg: { backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: color.line },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.gutter, minHeight: 60, paddingBottom: 6 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  wordmark: { fontFamily: font.bold, fontSize: 16, letterSpacing: 3.2 },
});
