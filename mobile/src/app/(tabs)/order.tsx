import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Illustration } from '@/components/Illustration';
import { T } from '@/components/T';
import { Tap } from '@/components/Tap';
import { BY_ID, money } from '@/data/menu';
import { tapHaptic } from '@/store/feedback';
import { linePrice, selectCount, selectTotal, useOrder } from '@/store/order';
import { color, font, radius, space } from '@/theme';

/** A list to show at the counter. The app takes no payment: you pay in the café. */
export default function Order() {
  const lines = useOrder(s => s.lines);
  const count = useOrder(selectCount);
  const total = useOrder(selectTotal);
  const changeLine = useOrder(s => s.changeLine);
  const clear = useOrder(s => s.clear);

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <View style={styles.head}>
        <T variant="title" accessibilityRole="header">Your order</T>
      </View>

      {!lines.length ? (
        <View style={styles.empty}>
          <Illustration name="flatwhite" size={120} round />
          <T variant="item" style={{ fontSize: 17 }}>Your order is empty</T>
          <T variant="small" tone={color.ink2} style={{ textAlign: 'center' }}>Add a flat white or the Full Fifty-Two and it will show up here.</T>
          <Button label="Browse the menu" onPress={() => router.navigate('/menu')} style={{ marginTop: 8 }} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ paddingHorizontal: space.gutter, paddingBottom: 40 }}>
          {lines.map(l => {
            const it = BY_ID[l.id];
            const extras = l.extras.map(x => BY_ID[x].name).join(', ');
            return (
              <View key={l.key} style={styles.line}>
                <Illustration name={it.ill ?? 'egg'} size={60} radius={14} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <T variant="label" style={{ fontSize: 15 }}>{it.name}</T>
                  {extras ? <T variant="meta" tone={color.ink3} style={{ fontSize: 12.5 }}>With {extras.toLowerCase()}</T> : null}
                  <T variant="meta" tone={color.ink3} style={{ fontSize: 12.5 }}>{money(linePrice(l))} each</T>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 8 }}>
                  <T variant="label" style={{ fontVariant: ['tabular-nums'] }}>{money(linePrice(l) * l.qty)}</T>
                  <View style={styles.stepper}>
                    <Tap style={styles.step} onPress={() => { changeLine(l.key, -1); tapHaptic(); }} accessibilityRole="button" accessibilityLabel={`One less ${it.name}`} hitSlop={6}>
                      <Icon name="minus" size={16} color={color.copper} stroke={2.6} />
                    </Tap>
                    <T variant="label" style={styles.qty}>{l.qty}</T>
                    <Tap style={styles.step} onPress={() => { changeLine(l.key, 1); tapHaptic(); }} accessibilityRole="button" accessibilityLabel={`One more ${it.name}`} hitSlop={6}>
                      <Icon name="plus" size={16} color={color.copper} stroke={2.6} />
                    </Tap>
                  </View>
                </View>
              </View>
            );
          })}

          <Button label="Add more items" kind="line" icon={<Icon name="plus" size={18} />} onPress={() => router.navigate('/menu')} style={{ marginTop: 16 }} />

          <View style={styles.sum}>
            <View style={styles.sumRow}><T>{count} {count === 1 ? 'item' : 'items'}</T><T variant="label" style={{ fontSize: 15 }}>{money(total)}</T></View>
            <View style={styles.sumRow}><T style={{ fontFamily: font.bold, fontSize: 18 }}>Total</T><T style={{ fontFamily: font.bold, fontSize: 18 }}>{money(total)}</T></View>
          </View>

          <View style={styles.howto}>
            <Icon name="info" color={color.copper} />
            <T variant="small" tone={color.ink2} style={{ flex: 1, fontSize: 13.5 }}>
              <T variant="small" style={{ fontFamily: font.semibold, fontSize: 13.5 }}>Show this screen at the counter. </T>
              This list helps you order quickly. The app doesn&apos;t take payment: you pay in the café.
            </T>
          </View>

          <Button label="Find us" onPress={() => router.navigate('/visit')} style={{ marginTop: 18 }} />
          <Tap style={styles.clearBtn} onPress={clear} accessibilityRole="button">
            <T variant="label" tone={color.ink2} style={{ textDecorationLine: 'underline' }}>Clear order</T>
          </Tap>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  head: { paddingHorizontal: space.gutter, minHeight: 60, justifyContent: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, padding: 32, paddingBottom: 80 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: color.line },
  stepper: { flexDirection: 'row', alignItems: 'center', height: 34, borderRadius: 10, borderWidth: 1.5, borderColor: '#E3D6CA', overflow: 'hidden' },
  step: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center' },
  qty: { minWidth: 22, textAlign: 'center', fontVariant: ['tabular-nums'] },
  sum: { marginTop: 18, padding: 18, borderRadius: radius.lg, backgroundColor: color.bg2, gap: 10 },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between' },
  howto: { marginTop: 16, padding: 16, borderRadius: radius.lg, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#DCCBBB', flexDirection: 'row', gap: 12 },
  clearBtn: { alignSelf: 'center', minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, marginTop: 8 },
});
