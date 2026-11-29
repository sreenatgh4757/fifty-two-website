import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { type Item } from '@/data/menu';
import { addedHaptic, tapHaptic, useFeedback } from '@/store/feedback';
import { selectQtyOf, useOrder } from '@/store/order';
import { color, font, shadow } from '@/theme';

import { Icon } from './Icon';
import { T } from './T';
import { Tap } from './Tap';

/** Delivery-app style control: an ADD button that turns into a − qty + stepper. */
export const AddControl = memo(function AddControl({ item, size = 'md' }: { item: Item; size?: 'md' | 'lg' }) {
  const qty = useOrder(selectQtyOf(item.id));
  const changeItem = useOrder(s => s.changeItem);
  const toast = useFeedback(s => s.show);
  const h = size === 'lg' ? 44 : 38;

  if (item.price == null) {
    return (
      <View style={[styles.add, { height: h }, styles.ask]}>
        <T variant="meta" tone={color.ink3}>Ask in store</T>
      </View>
    );
  }

  if (!qty) {
    return (
      <Tap
        accessibilityRole="button"
        accessibilityLabel={`Add ${item.name}`}
        onPress={() => { changeItem(item.id, 1); addedHaptic(); toast(`${item.name} added`); }}
        style={[styles.add, { height: h }]}>
        <T variant="label" tone={color.copper} style={{ letterSpacing: 0.5, fontFamily: font.bold }}>ADD</T>
      </Tap>
    );
  }

  return (
    <View style={[styles.stepper, { height: h }]} accessibilityRole="adjustable" accessibilityLabel={`${item.name}, ${qty} in your order`}>
      <Tap accessibilityRole="button" accessibilityLabel={`One less ${item.name}`} onPress={() => { changeItem(item.id, -1); tapHaptic(); }} style={[styles.step, { height: h }]} hitSlop={4}>
        <Icon name="minus" size={16} color="#fff" stroke={2.6} />
      </Tap>
      <T variant="label" tone="#fff" style={styles.qty} accessibilityLiveRegion="polite">{qty}</T>
      <Tap accessibilityRole="button" accessibilityLabel={`One more ${item.name}`} onPress={() => { changeItem(item.id, 1); tapHaptic(); }} style={[styles.step, { height: h }]} hitSlop={4}>
        <Icon name="plus" size={16} color="#fff" stroke={2.6} />
      </Tap>
    </View>
  );
});

const styles = StyleSheet.create({
  add: { minWidth: 92, borderRadius: 10, backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#E3D6CA', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, ...shadow },
  ask: { borderStyle: 'dashed' },
  stepper: { minWidth: 92, flexDirection: 'row', alignItems: 'center', borderRadius: 10, backgroundColor: color.copper, overflow: 'hidden' },
  step: { width: 34, alignItems: 'center', justifyContent: 'center' },
  qty: { minWidth: 24, textAlign: 'center', fontVariant: ['tabular-nums'] },
});
