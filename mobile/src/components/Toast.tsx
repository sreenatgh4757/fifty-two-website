import { useEffect, useState } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useFeedback } from '@/store/feedback';
import { color } from '@/theme';

import { Icon } from './Icon';
import { T } from './T';
import { NATIVE_DRIVER } from '@/lib/motion';

/** Confirms each add ("Flat white added"), then slides away. Announced to screen readers. */
export function Toast() {
  const { message, id, hide } = useFeedback();
  const insets = useSafeAreaInsets();
  const [y] = useState(() => new Animated.Value(-120));

  useEffect(() => {
    if (!message) return;
    Animated.spring(y, { toValue: 0, useNativeDriver: NATIVE_DRIVER, speed: 18, bounciness: 6 }).start();
    const t = setTimeout(() => {
      Animated.timing(y, { toValue: -120, duration: 220, useNativeDriver: NATIVE_DRIVER }).start(() => hide());
    }, 1800);
    return () => clearTimeout(t);
  }, [id, message, y, hide]);

  if (!message) return null;
  return (
    <Animated.View
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      style={[styles.toast, { top: insets.top + 10, transform: [{ translateY: y }] }]}>
      <Icon name="check" size={20} color="#8FD4A0" />
      <T variant="label" tone="#fff" style={{ fontSize: 14 }}>{message}</T>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: { position: 'absolute', alignSelf: 'center', zIndex: 100, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: color.ink, paddingVertical: 12, paddingHorizontal: 18, borderRadius: 14, maxWidth: '92%' },
});
