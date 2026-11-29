import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import type { Status } from '@/lib/hours';
import { color } from '@/theme';

import { T } from './T';
import { NATIVE_DRIVER } from '@/lib/motion';

/** Live open/closed pill. The dot breathes only while the shop is open. */
export function StatusPill({ status, onDark }: { status: Status; onDark?: boolean }) {
  const reduce = useReducedMotion();
  const [pulse] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!status.open || reduce) return;
    const loop = Animated.loop(Animated.timing(pulse, { toValue: 1, duration: 2000, useNativeDriver: NATIVE_DRIVER }));
    loop.start();
    return () => loop.stop();
  }, [status.open, reduce, pulse]);

  const fg = status.open ? color.green : color.closed;
  const bg = onDark ? '#fff' : status.open ? color.greenBg : color.closedBg;
  return (
    <View style={[styles.pill, { backgroundColor: bg }]} accessibilityLabel={status.short}>
      <View style={styles.dotWrap}>
        {status.open && (
          <Animated.View style={[styles.ring, { backgroundColor: fg, opacity: pulse.interpolate({ inputRange: [0, 0.7, 1], outputRange: [0.4, 0, 0] }), transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 2.6] }) }] }]} />
        )}
        <View style={[styles.dot, { backgroundColor: fg }]} />
      </View>
      <T variant="meta" tone={fg} style={{ fontSize: 12.5 }}>{status.short}</T>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 7, paddingLeft: 10, paddingRight: 12, borderRadius: 999, alignSelf: 'flex-start' },
  dotWrap: { width: 8, height: 8, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4 },
  ring: { position: 'absolute', width: 8, height: 8, borderRadius: 4 },
});
