import * as Clipboard from 'expo-clipboard';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { CartBar } from '@/components/CartBar';
import { Icon, type IconName } from '@/components/Icon';
import { StatusPill } from '@/components/StatusPill';
import { T } from '@/components/T';
import { Tap } from '@/components/Tap';
import { SHOP } from '@/data/menu';
import { DAY_NAMES, hourLabel, HOURS, WEEK } from '@/lib/hours';
import { useShopStatus } from '@/lib/useStatus';
import { tapHaptic } from '@/store/feedback';
import { color, font, radius, shadow, space } from '@/theme';

const AMENITIES: [IconName, string][] = [
  ['sun', 'All day breakfast'], ['takeaway', 'Takeaway'], ['leaf', 'Vegan and vegetarian options'],
  ['terrace', 'Covered terrace'], ['glass', 'Bar, café and lounge'], ['wifi', 'WiFi and music'],
];

export default function Visit() {
  const { status, today } = useShopStatus();
  const insets = useSafeAreaInsets();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await Clipboard.setStringAsync(SHOP.address);
    tapHaptic(); setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
        <Image source={require('@/assets/photos/shopfront.webp')} style={[styles.hero, { marginTop: 0, height: 290 + insets.top }]} contentFit="cover"
          accessibilityLabel="The Fifty-Two shop front with copper FIFTY-TWO letters above open doors" />
        <View style={styles.card}>
          <StatusPill status={status} />
          <T variant="title" accessibilityRole="header" style={{ marginTop: 6 }}>Fifty-Two</T>
          <T tone={color.ink2} style={{ fontSize: 14.5 }}>{SHOP.address}</T>
          <Tap style={styles.copy} onPress={copy} accessibilityRole="button" accessibilityLabel={copied ? 'Address copied' : 'Copy address'}>
            <Icon name={copied ? 'check' : 'copy'} size={18} color={color.copper} />
            <T variant="label" tone={color.copper} style={{ fontSize: 13.5 }}>{copied ? 'Copied' : 'Copy address'}</T>
          </Tap>
          <View style={styles.btns}>
            <Button label="Directions" icon={<Icon name="nav" size={18} color="#fff" />} onPress={() => Linking.openURL(SHOP.mapsHref)} style={{ flex: 1 }} />
            <Button label="Call" kind="line" icon={<Icon name="phone" size={18} />} onPress={() => Linking.openURL(SHOP.phoneHref)} style={{ flex: 1 }}
              accessibilityLabel={`Call ${SHOP.phoneDisplay}`} />
          </View>
        </View>

        <View style={styles.wrap}>
          <T variant="heading" accessibilityRole="header" style={styles.h}>Opening hours</T>
          <T variant="small" tone={color.ink3} style={{ marginBottom: 4 }}>{status.detail}</T>
          {WEEK.map(d => {
            const h = HOURS[d], isToday = d === today;
            return (
              <View key={d} style={styles.hour} accessible accessibilityLabel={`${DAY_NAMES[d]}${isToday ? ', today' : ''}: ${h ? `${hourLabel(h[0])} to ${hourLabel(h[1])}` : 'closed'}`}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <T style={isToday ? { fontFamily: font.semibold } : null}>{DAY_NAMES[d]}</T>
                  {isToday ? <View style={styles.today}><T variant="meta" tone={color.copper} style={{ fontFamily: font.semibold, fontSize: 11 }}>Today</T></View> : null}
                </View>
                <T style={[{ fontVariant: ['tabular-nums'] }, isToday ? { fontFamily: font.semibold } : null]} tone={h ? color.ink : color.ink3}>
                  {h ? `${hourLabel(h[0])} – ${hourLabel(h[1])}` : 'Closed'}
                </T>
              </View>
            );
          })}
          <T variant="small" tone={color.ink2} style={{ marginTop: 12, fontSize: 14 }}>
            Phone <T variant="label" style={{ fontSize: 15 }} selectable>{SHOP.phoneDisplay}</T>
          </T>

          <T variant="heading" accessibilityRole="header" style={styles.h}>What you&apos;ll find</T>
          <View style={styles.amen}>
            {AMENITIES.map(([icon, label]) => (
              <View key={label} style={styles.amenItem}>
                <Icon name={icon} color={color.copper} />
                <T variant="small" style={{ flex: 1, fontFamily: font.medium, fontSize: 13.5 }}>{label}</T>
              </View>
            ))}
          </View>

          <T variant="heading" accessibilityRole="header" style={styles.h}>Have a look around</T>
          <View style={styles.grid}>
            <Image source={require('@/assets/photos/interior.webp')} style={[styles.gimg, styles.wide]} contentFit="cover" accessibilityLabel="The dining room with the counter at the back" />
            <Image source={require('@/assets/photos/venice.webp')} style={styles.gimg} contentFit="cover" accessibilityLabel="The Venice mural corner" />
            <Image source={require('@/assets/photos/terrace.webp')} style={styles.gimg} contentFit="cover" accessibilityLabel="The covered terrace" />
            <Image source={require('@/assets/photos/bw.webp')} style={[styles.gimg, styles.wide]} contentFit="cover" accessibilityLabel="The dining room in black and white" />
          </View>
        </View>
      </ScrollView>
      <CartBar />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  wrap: { paddingHorizontal: space.gutter },
  hero: { width: '100%' },
  card: { marginTop: -38, marginHorizontal: space.gutter, padding: 20, gap: 6, borderRadius: radius.xl, backgroundColor: '#fff', ...shadow },
  copy: { alignSelf: 'flex-start', minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6 },
  btns: { flexDirection: 'row', gap: 10, marginTop: 6 },
  h: { marginTop: 34, marginBottom: 10 },
  hour: { minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: color.line },
  today: { paddingVertical: 3, paddingHorizontal: 8, borderRadius: 999, backgroundColor: color.tint },
  amen: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  amenItem: { width: '48.5%', flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: radius.md, backgroundColor: color.bg2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  gimg: { flexGrow: 1, width: '47%', aspectRatio: 3 / 4, borderRadius: radius.md, backgroundColor: '#EEE7E0' },
  wide: { width: '100%', aspectRatio: 16 / 10 },
});
