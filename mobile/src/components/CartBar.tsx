import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { money } from '@/data/menu';
import { selectCount, selectTotal, useOrder } from '@/store/order';
import { color, font, shadow } from '@/theme';

import { Icon } from './Icon';
import { T } from './T';
import { Tap } from './Tap';

/** Floating "2 items · £6.50 · View order" bar above the tab bar. Hidden when the order is empty. */
export function CartBar() {
  const count = useOrder(selectCount);
  const total = useOrder(selectTotal);
  if (!count) return null;
  return (
    <View style={styles.wrap} pointerEvents="box-none">
      <Tap
        style={styles.bar}
        pressedScale={0.98}
        accessibilityRole="button"
        accessibilityLabel={`View order: ${count} ${count === 1 ? 'item' : 'items'}, ${money(total)}`}
        onPress={() => router.navigate('/order')}>
        <View>
          <T variant="label" tone="#fff">{count} {count === 1 ? 'item' : 'items'}</T>
          <T variant="meta" tone="rgba(255,255,255,.9)">{money(total)}</T>
        </View>
        <View style={styles.cta}>
          <T variant="label" tone="#fff" style={{ fontFamily: font.semibold }}>View order</T>
          <Icon name="chev" size={18} color="#fff" />
        </View>
      </Tap>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 14, right: 14, bottom: 12 },
  bar: { minHeight: 56, borderRadius: 16, backgroundColor: color.copper, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 16, paddingRight: 8, ...shadow },
  cta: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, borderRadius: 12, backgroundColor: 'rgba(255,255,255,.16)' },
});
