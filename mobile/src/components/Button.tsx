import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { color } from '@/theme';

import { T } from './T';
import { Tap } from './Tap';

type Kind = 'copper' | 'line' | 'light' | 'ghostDark';

const KIND: Record<Kind, { bg: string; fg: string; border?: string }> = {
  copper: { bg: color.copper, fg: '#fff' },
  line: { bg: '#fff', fg: color.ink, border: color.line },
  light: { bg: '#fff', fg: color.espresso },
  ghostDark: { bg: 'transparent', fg: '#fff', border: 'rgba(244,234,221,.6)' },
};

export function Button({ label, onPress, kind = 'copper', icon, right, style, accessibilityLabel }: {
  label: string; onPress: () => void; kind?: Kind; icon?: ReactNode; right?: ReactNode; style?: StyleProp<ViewStyle>; accessibilityLabel?: string;
}) {
  const k = KIND[kind];
  return (
    <Tap
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={[styles.btn, { backgroundColor: k.bg, borderColor: k.border ?? k.bg, borderWidth: k.border ? 1.5 : 0 }, right ? styles.split : null, style]}>
      <View style={styles.row}>
        {icon}
        <T variant="label" tone={k.fg} style={{ fontSize: 15 }} numberOfLines={1}>{label}</T>
      </View>
      {right}
    </Tap>
  );
}

const styles = StyleSheet.create({
  btn: { minHeight: 48, borderRadius: 999, paddingHorizontal: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  split: { justifyContent: 'space-between', borderRadius: 14, minHeight: 52, paddingHorizontal: 18 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
