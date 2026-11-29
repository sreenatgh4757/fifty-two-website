import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Illustration } from '@/components/Illustration';
import { T } from '@/components/T';
import { Tap } from '@/components/Tap';
import { BY_ID, categoryName, EXTRAS, money } from '@/data/menu';
import { addedHaptic, tapHaptic, useFeedback } from '@/store/feedback';
import { useOrder } from '@/store/order';
import { color, font, space } from '@/theme';

const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

/** Item detail: big illustration, description, optional sides, quantity and "Add to order · £x". */
export default function ItemSheet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = BY_ID[id ?? ''];
  const insets = useSafeAreaInsets();
  const add = useOrder(s => s.add);
  const toast = useFeedback(s => s.show);
  const [qty, setQty] = useState(1);
  const [picked, setPicked] = useState<string[]>([]);

  // Web: Esc closes the sheet, as people expect from a dialog.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const total = useMemo(() => item?.price == null ? 0 : (item.price + picked.reduce((s, x) => s + (BY_ID[x].price ?? 0), 0)) * qty, [item, picked, qty]);

  if (!item) return <Redirect href="/" />;

  const toggle = (x: string) => { tapHaptic(); setPicked(p => (p.includes(x) ? p.filter(v => v !== x) : [...p, x])); };
  const onAdd = () => {
    add(item.id, picked, qty);
    addedHaptic();
    toast(`${qty} × ${item.name} added`);
    close();
  };

  const body = (
    <>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 12 }} bounces={false}>
        <Illustration name={item.ill ?? 'egg'} inset={0.86} radius={0} style={styles.art} />
        <View style={styles.body}>
          <View style={styles.tags}>
            {item.diet ? (
              <>
                <View style={styles.diet}><T variant="meta" tone={color.green} style={{ fontFamily: font.bold, fontSize: 11 }}>{item.diet}</T></View>
                <T variant="small" tone={color.ink3}>{item.diet === 'VE' ? 'Vegan' : 'Vegetarian'}</T>
              </>
            ) : null}
            {item.tag ? <T variant="meta" tone={color.copper} style={{ fontFamily: font.semibold }}>{item.tag}</T> : null}
            <T variant="small" tone={color.ink3}>{categoryName(item.cat)}</T>
          </View>
          <T variant="title" accessibilityRole="header" nativeID="sheetTitle">{item.name}</T>
          <T variant="label" tone={color.copper} style={{ fontSize: 18 }}>{item.price == null ? 'Ask in store' : money(item.price)}</T>
          {item.desc ? <T tone={color.ink2} style={{ fontSize: 14.5 }}>{item.desc}</T> : null}
        </View>

        {item.extras ? (
          <View style={styles.opts}>
            <T variant="item" accessibilityRole="header">Add to your plate</T>
            <T variant="small" tone={color.ink3} style={{ marginBottom: 6 }}>Optional. Pick as many as you like.</T>
            {EXTRAS.map(x => {
              const on = picked.includes(x.id);
              return (
                <Pressable key={x.id} onPress={() => toggle(x.id)} style={({ pressed }) => [styles.opt, pressed && { backgroundColor: color.tint }]}
                  accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={`${x.name}, plus ${money(x.price!)}`}>
                  <View style={[styles.box, on && styles.boxOn]}>{on ? <Icon name="check" size={15} color="#fff" stroke={3} /> : null}</View>
                  <T style={{ flex: 1 }}>{x.name}</T>
                  <T variant="small" tone={color.ink2} style={{ fontFamily: font.medium, fontVariant: ['tabular-nums'] }}>+{money(x.price!)}</T>
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) + 2 }]}>
        {item.price == null ? (
          <T tone={color.ink2} style={{ flex: 1, textAlign: 'center' }}>Ask at the counter for today&apos;s price.</T>
        ) : (
          <>
            <View style={styles.stepper}>
              <Tap style={styles.step} onPress={() => { setQty(q => Math.max(1, q - 1)); tapHaptic(); }} accessibilityRole="button" accessibilityLabel="One less" disabled={qty <= 1}>
                <Icon name="minus" size={18} color={qty <= 1 ? color.ink3 : color.copper} stroke={2.6} />
              </Tap>
              <T variant="label" style={styles.qty} accessibilityLabel={`Quantity ${qty}`}>{qty}</T>
              <Tap style={styles.step} onPress={() => { setQty(q => q + 1); tapHaptic(); }} accessibilityRole="button" accessibilityLabel="One more">
                <Icon name="plus" size={18} color={color.copper} stroke={2.6} />
              </Tap>
            </View>
            <Button label="Add to order" onPress={onAdd} style={{ flex: 1 }} accessibilityLabel={`Add ${qty} to order, ${money(total)}`}
              right={<T variant="label" tone="#fff" style={{ fontSize: 15, fontVariant: ['tabular-nums'] }}>{money(total)}</T>} />
          </>
        )}
      </View>
    </>
  );

  if (Platform.OS !== 'web') {
    // Native formSheet: the system draws the grabber and handles drag-to-close.
    return (
      <View style={styles.native} accessibilityViewIsModal>
        {body}
        <Tap style={styles.x} onPress={close} accessibilityRole="button" accessibilityLabel="Close"><Icon name="x" /></Tap>
      </View>
    );
  }

  // Web: our own bottom sheet over a dimmed backdrop. Backdrop, Esc and the close button all close it.
  return (
    <View style={StyleSheet.absoluteFill}>
      <Pressable style={styles.backdrop} onPress={close} accessibilityLabel="Close" />
      <View style={styles.webSheet} role="dialog" aria-modal aria-labelledby="sheetTitle">
        <View style={styles.grab} />
        {body}
        <Tap style={styles.x} onPress={close} accessibilityRole="button" accessibilityLabel="Close"><Icon name="x" /></Tap>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  native: { flex: 1, backgroundColor: color.bg },
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(20,12,8,.45)' },
  webSheet: { position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: '92%', height: '92%', backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28, overflow: 'hidden' },
  grab: { position: 'absolute', top: 8, alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: 'rgba(36,23,15,.22)', zIndex: 3 },
  x: { position: 'absolute', top: 14, right: 14, width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', zIndex: 4, boxShadow: '0 3px 10px rgba(0,0,0,.12)' },
  art: { width: '100%', height: 230 },
  body: { paddingHorizontal: space.gutter, paddingTop: 20, gap: 8 },
  tags: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  diet: { minWidth: 26, height: 20, paddingHorizontal: 6, borderRadius: 6, backgroundColor: color.greenBg, alignItems: 'center', justifyContent: 'center' },
  opts: { marginTop: 18, borderTopWidth: 8, borderTopColor: color.bg2, paddingHorizontal: space.gutter, paddingTop: 18 },
  opt: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: color.line },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: '#CFC2B6', alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: color.copper, borderColor: color.copper },
  foot: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: space.gutter, paddingTop: 12, borderTopWidth: 1, borderTopColor: color.line, backgroundColor: '#fff' },
  stepper: { flexDirection: 'row', alignItems: 'center', height: 52, borderRadius: 14, borderWidth: 1.5, borderColor: '#E3D6CA' },
  step: { width: 44, height: 52, alignItems: 'center', justifyContent: 'center' },
  qty: { minWidth: 24, textAlign: 'center', fontVariant: ['tabular-nums'], fontSize: 16 },
});
