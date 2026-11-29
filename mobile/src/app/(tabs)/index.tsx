import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useCallback, useEffect, useState } from 'react';
import { Animated, Linking, ScrollView, StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AddControl } from '@/components/AddControl';
import { Button } from '@/components/Button';
import { CartBar } from '@/components/CartBar';
import { Icon, Mark52 } from '@/components/Icon';
import { Illustration } from '@/components/Illustration';
import { SectionHead } from '@/components/SectionHead';
import { StatusPill } from '@/components/StatusPill';
import { T } from '@/components/T';
import { Tap } from '@/components/Tap';
import { BY_ID, CATEGORIES, money, PICKS, SHOP, type Item } from '@/data/menu';
import { useShopStatus } from '@/lib/useStatus';
import { addedHaptic, useFeedback } from '@/store/feedback';
import { selectQtyOf, useOrder } from '@/store/order';
import { color, font, radius, shadow, space } from '@/theme';
import { NATIVE_DRIVER } from '@/lib/motion';

const P = {
  cup: require('@/assets/photos/cup.png'),
  poster: require('@/assets/photos/inside-poster.webp'),
  beans: require('@/assets/photos/beans.webp'),
  neon: require('@/assets/photos/neon.webp'),
  shopfront: require('@/assets/photos/shopfront.webp'),
  venice: require('@/assets/photos/venice.webp'),
  interior: require('@/assets/photos/interior.webp'),
  ceiling: require('@/assets/photos/ceiling.webp'),
  bar: require('@/assets/photos/bar.webp'),
  terrace: require('@/assets/photos/terrace.webp'),
};

const GALLERY = [
  { src: P.venice, title: 'The Venice corner', note: 'Copper lamps and a canal on the wall', alt: 'Tables under copper lamps beside a Venice canal mural' },
  { src: P.interior, title: 'The dining room', note: 'Brick, timber and plenty of tables', alt: 'The dining room with wooden tables and the coffee counter' },
  { src: P.ceiling, title: 'Look up', note: 'The pressed copper ceiling', alt: 'Pressed copper ceiling tiles with round pendant lights' },
  { src: P.bar, title: 'The bar', note: 'Wine, spritz and cold beer', alt: 'Bottles on the bar shelf under copper lamps' },
  { src: P.terrace, title: 'The terrace', note: 'Covered seating under the vines', alt: 'The covered terrace with wooden benches under hanging greenery' },
];

const openItem = (id: string) => router.push({ pathname: '/item/[id]', params: { id } });

export default function Home() {
  const { status, greeting } = useShopStatus();
  const sig = BY_ID.full;

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <ScrollView contentContainerStyle={{ paddingBottom: 96 }} showsVerticalScrollIndicator={false}>
        <View style={styles.top}>
          <View style={styles.brand} accessible accessibilityLabel="Fifty-Two">
            <Mark52 size={34} />
            <T variant="label" style={styles.wordmark}>FIFTY-TWO</T>
          </View>
          <Tap onPress={() => router.navigate('/visit')} accessibilityRole="link" accessibilityHint="Opens opening hours">
            <StatusPill status={status} />
          </Tap>
        </View>

        <View style={styles.wrap}>
          <T variant="display" accessibilityRole="header">{greeting}</T>
          <T tone={color.ink2} style={{ marginTop: 2 }}>What can we get you today?</T>
          <Tap style={styles.search} pressedScale={0.99} accessibilityRole="search" accessibilityLabel="Search the menu"
            onPress={() => router.navigate({ pathname: '/menu', params: { focus: String(Date.now()) } })}>
            <Icon name="search" color={color.copper} />
            <T tone={color.ink3}>Search coffee, breakfast, tea…</T>
          </Tap>
          <Hero />
        </View>

        <SectionHead title="What are you in the mood for?" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hrow}>
          {CATEGORIES.map(c => (
            <Tap key={c.id} style={styles.cat} accessibilityRole="link" accessibilityLabel={c.name}
              onPress={() => router.navigate({ pathname: '/menu', params: { cat: c.id } })}>
              <Illustration name={c.ill} size={72} round />
              <T variant="small" style={{ fontFamily: font.medium, textAlign: 'center' }}>{c.short}</T>
            </Tap>
          ))}
        </ScrollView>

        <SectionHead title="Our signature breakfast" link={{ pathname: '/menu', params: { cat: 'signature' } }} linkLabel="Menu" />
        <View style={styles.wrap}>
          <View style={styles.sig}>
            <Tap onPress={() => openItem(sig.id)} accessibilityRole="button" accessibilityLabel={`Open ${sig.name}`}>
              <Illustration name={sig.ill} size={112} />
            </Tap>
            <View style={{ flex: 1, minWidth: 0 }}>
              <T variant="item" style={{ fontSize: 17 }}>{sig.name}</T>
              <T variant="small" tone={color.ink2} numberOfLines={2} style={{ marginTop: 4 }}>{sig.desc}</T>
              <View style={styles.sigFoot}>
                <T variant="label" style={{ fontSize: 15 }}>{money(sig.price!)}</T>
                <AddControl item={sig} />
              </View>
            </View>
          </View>
        </View>

        <SectionHead title="Our picks" link="/menu" linkLabel="See all" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.hrow, { gap: 14 }]} decelerationRate="fast" snapToInterval={182}>
          {PICKS.map(id => <PickCard key={id} item={BY_ID[id]} />)}
        </ScrollView>

        <View style={[styles.wrap, { marginTop: 26 }]}>
          <Tap style={styles.story} pressedScale={0.985} onPress={() => router.push('/story')} accessibilityRole="button" accessibilityLabel="Watch the story: from bean to cup, in 3D">
            <T variant="title" tone="#fff">From bean to cup</T>
            <T variant="small" tone="rgba(255,255,255,.8)" style={{ maxWidth: 260 }}>
              Scroll through how we make your flat white, from the bean to the last pour of milk. It takes about a minute.
            </T>
            <View style={styles.storyBtn}>
              <View style={styles.play}><Icon name="play" size={13} color="#fff" fill="#fff" stroke={0} /></View>
              <T variant="label" tone="#fff">Watch the story</T>
            </View>
          </Tap>
        </View>

        <View style={[styles.wrap, { marginTop: 18 }]}>
          <StepInside />
        </View>

        <View style={[styles.wrap, { marginTop: 18 }]}>
          <View style={styles.partner}>
            <Image source={P.beans} style={{ width: '100%', aspectRatio: 16 / 10 }} contentFit="cover" accessibilityLabel="Bags of Bad Hand Coffee Shaka blend on the Fifty-Two counter" />
            <View style={{ padding: 20, gap: 6 }}>
              <T variant="heading">Roasted down the road by Bad Hand Coffee</T>
              <T variant="small" tone={color.ink2} style={{ fontSize: 14 }}>Our house espresso is Shaka, hand roasted in Bournemouth. It tastes of:</T>
              <View style={styles.notes}>
                {['Chocolate', 'Orange', 'Molasses'].map(n => (
                  <View key={n} style={styles.chip}><T variant="meta" tone={color.espresso} style={{ fontSize: 12.5 }}>{n}</T></View>
                ))}
              </View>
            </View>
          </View>
        </View>

        <SectionHead title="Inside Fifty-Two" link="/visit" linkLabel="Find us" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.hrow, { gap: 14 }]} decelerationRate="fast" snapToInterval={250}>
          {GALLERY.map(g => (
            <View key={g.title} style={{ width: 236, gap: 4 }}>
              <Image source={g.src} style={styles.gimg} contentFit="cover" accessibilityLabel={g.alt} transition={200} />
              <T variant="label" style={{ fontSize: 14.5, marginTop: 6 }}>{g.title}</T>
              <T variant="small" tone={color.ink3}>{g.note}</T>
            </View>
          ))}
        </ScrollView>

        <View style={[styles.wrap, { marginTop: 26 }]}>
          <View style={styles.neon}>
            <Image source={P.neon} style={StyleSheet.absoluteFill} contentFit="cover" accessibilityLabel="The covered terrace with the glowing 52 neon sign" />
            <View style={[StyleSheet.absoluteFill, styles.neonShade]} />
            <T variant="small" tone={color.copperHi} style={{ fontFamily: font.semibold }}>On the chalkboard</T>
            <T style={styles.neonTxt}>Happy hour,{'\n'}every hour</T>
            <T variant="small" tone="rgba(255,255,255,.85)" style={{ marginTop: 8 }}>Wine, spritz and cold beer on the covered terrace.</T>
          </View>
        </View>

        <SectionHead title="Your Fifty-Two" />
        <View style={styles.wrap}>
          <View style={styles.store}>
            <View>
              <Image source={P.shopfront} style={{ width: '100%', aspectRatio: 16 / 9 }} contentFit="cover" accessibilityLabel="The Fifty-Two shop front with copper letters above open doors" />
              <View style={{ position: 'absolute', left: 14, top: 14 }}><StatusPill status={status} onDark /></View>
            </View>
            <View style={{ padding: 18, gap: 4 }}>
              <T variant="item" style={{ fontSize: 17 }}>Fifty-Two</T>
              <T variant="small" tone={color.ink2} style={{ fontSize: 14 }}>{SHOP.address}</T>
              <T variant="small" tone={color.ink3}>{status.detail}</T>
              <View style={styles.btns}>
                <Button label="Directions" icon={<Icon name="nav" size={18} color="#fff" />} onPress={() => Linking.openURL(SHOP.mapsHref)} style={{ flex: 1 }} />
                <Button label="Hours & info" kind="line" onPress={() => router.navigate('/visit')} style={{ flex: 1 }} />
              </View>
            </View>
          </View>

          <View style={styles.foot}>
            <View style={styles.brand}><Mark52 size={26} /><T variant="label" style={[styles.wordmark, { fontSize: 14 }]}>FIFTY-TWO</T></View>
            <T variant="meta" tone={color.ink3} style={{ textAlign: 'center' }}>{SHOP.address}</T>
            <T variant="meta" tone={color.ink3} style={{ textAlign: 'center' }}>Coffee by Bad Hand Coffee. Prices may change, so please check in store.</T>
          </View>
        </View>
      </ScrollView>
      <CartBar />
    </SafeAreaView>
  );
}

/** The one orchestrated motion on Home: the cup floats gently, like the steam above it. */
function Hero() {
  const reduce = useReducedMotion();
  const [t] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduce) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(t, { toValue: 1, duration: 3000, useNativeDriver: NATIVE_DRIVER }),
      Animated.timing(t, { toValue: 0, duration: 3000, useNativeDriver: NATIVE_DRIVER }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [reduce, t]);

  return (
    <View style={styles.hero}>
      <Animated.View style={[styles.cupWrap, { transform: [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, -8] }) }, { rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['-2deg', '1.5deg'] }) }] }]}>
        <Image source={P.cup} style={{ width: 154, height: 232 }} contentFit="contain" accessibilityLabel="The Fifty-Two kraft takeaway cup" />
      </Animated.View>
      <View style={{ maxWidth: '58%', gap: 8 }}>
        <T variant="small" tone={color.copperHi} style={{ fontFamily: font.semibold }}>Coffee by Bad Hand</T>
        <T variant="title" tone="#fff" style={{ fontSize: 25, lineHeight: 29 }}>Coffee with character</T>
        <T variant="small" tone="rgba(255,255,255,.82)">Our flat white, made with the Shaka house blend.</T>
        <T variant="label" tone={color.copperHi} style={{ fontSize: 15 }}>Flat white, {money(BY_ID.flatwhite.price!)}</T>
      </View>
      <Button label="Order a flat white" kind="light" onPress={() => openItem('flatwhite')} style={{ alignSelf: 'flex-start', marginTop: 18 }} />
    </View>
  );
}

function PickCard({ item }: { item: Item }) {
  const qty = useOrder(selectQtyOf(item.id));
  const changeItem = useOrder(s => s.changeItem);
  const toast = useFeedback(s => s.show);
  const onPlus = () => {
    // Breakfast plates open the sheet first so people can add sides.
    if (item.extras && !qty) return openItem(item.id);
    changeItem(item.id, 1); addedHaptic(); toast(`${item.name} added`);
  };
  return (
    <View style={{ width: 168, gap: 8 }}>
      <View>
        <Tap onPress={() => openItem(item.id)} accessibilityRole="button" accessibilityLabel={`Open ${item.name}`} pressedScale={0.98}>
          <Illustration name={item.ill} size={168} radius={radius.lg} inset={0.78} style={{ height: 150 }} />
        </Tap>
        <Tap onPress={onPlus} style={[styles.plus, qty ? { backgroundColor: color.copper } : null]} accessibilityRole="button"
          accessibilityLabel={qty ? `Add another ${item.name}, ${qty} in your order` : `Add ${item.name}`}>
          {qty ? <T variant="label" tone="#fff" style={{ fontFamily: font.bold }}>{qty}</T> : <Icon name="plus" size={20} color={color.copper} stroke={2.4} />}
        </Tap>
      </View>
      <T variant="label" style={{ fontSize: 14.5, minHeight: 38 }} numberOfLines={2}>{item.name}</T>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        {item.diet ? <View style={styles.diet}><T variant="meta" tone={color.green} style={{ fontFamily: font.bold, fontSize: 11 }}>{item.diet}</T></View> : null}
        <T variant="label">{money(item.price!)}</T>
      </View>
    </View>
  );
}

function StepInside() {
  const reduce = useReducedMotion();
  const player = useVideoPlayer(require('@/assets/photos/inside.mp4'), p => { p.loop = true; p.muted = true; });
  // Only play while Home is on screen, and never when the person prefers reduced motion.
  useFocusEffect(useCallback(() => {
    if (!reduce) player.play();
    return () => player.pause();
  }, [player, reduce]));

  return (
    <Tap style={styles.vcard} pressedScale={0.985} onPress={() => router.navigate('/visit')} accessibilityRole="link" accessibilityLabel="Step inside Fifty-Two. Opens Find us">
      <Image source={P.poster} style={StyleSheet.absoluteFill} contentFit="cover" />
      <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls={false} pointerEvents="none" />
      <View style={[StyleSheet.absoluteFill, styles.vshade]} />
      <View style={styles.vlabel}><T variant="meta" tone="#fff">Step inside</T></View>
      <View style={styles.vcap}>
        <T variant="title" tone="#fff">52 St Swithun&apos;s Road</T>
        <T variant="small" tone="rgba(255,255,255,.85)">A bar, café and lounge. The number on the door is the name on the cup.</T>
      </View>
    </Tap>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  wrap: { paddingHorizontal: space.gutter },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.gutter, minHeight: 60 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  wordmark: { fontFamily: font.bold, fontSize: 16, letterSpacing: 3.2 },
  search: { marginTop: 16, minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, borderRadius: radius.md, backgroundColor: color.bg2 },
  hero: { marginTop: 18, borderRadius: radius.xl, backgroundColor: color.espresso, minHeight: 250, padding: 22, overflow: 'hidden', justifyContent: 'space-between' },
  cupWrap: { position: 'absolute', right: -4, bottom: -16 },
  hrow: { paddingHorizontal: space.gutter, gap: 10, paddingBottom: 6 },
  cat: { width: 78, alignItems: 'center', gap: 8 },
  sig: { flexDirection: 'row', gap: 16, alignItems: 'center', padding: 16, borderRadius: radius.lg, backgroundColor: '#fff', borderWidth: 1, borderColor: color.line, ...shadow },
  sigFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10, gap: 8 },
  plus: { position: 'absolute', right: 8, bottom: 8, width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', ...shadow },
  diet: { minWidth: 26, height: 20, paddingHorizontal: 6, borderRadius: 6, backgroundColor: color.greenBg, alignItems: 'center', justifyContent: 'center' },
  story: { borderRadius: radius.xl, backgroundColor: '#1C120C', padding: 22, minHeight: 210, justifyContent: 'flex-end', gap: 8, overflow: 'hidden' },
  storyBtn: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8, minHeight: 48, paddingLeft: 8, paddingRight: 20, borderRadius: 999, backgroundColor: color.copper },
  play: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,.18)', alignItems: 'center', justifyContent: 'center' },
  vcard: { borderRadius: radius.xl, overflow: 'hidden', aspectRatio: 4 / 5, backgroundColor: '#2a1d15' },
  vshade: { backgroundColor: 'rgba(17,10,6,.28)' },
  vlabel: { position: 'absolute', top: 16, left: 16, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 999, backgroundColor: 'rgba(0,0,0,.45)' },
  vcap: { position: 'absolute', left: 20, right: 20, bottom: 20, gap: 6 },
  partner: { borderRadius: radius.xl, overflow: 'hidden', backgroundColor: color.bg2 },
  notes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  chip: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 999, backgroundColor: color.tint },
  gimg: { width: 236, height: 296, borderRadius: radius.lg, backgroundColor: '#EEE7E0' },
  neon: { borderRadius: radius.xl, overflow: 'hidden', minHeight: 300, padding: 22, justifyContent: 'flex-end' },
  neonShade: { backgroundColor: 'rgba(17,12,9,.55)' },
  neonTxt: { fontFamily: font.semibold, fontSize: 30, lineHeight: 35, color: '#FFF5DE', textShadowColor: 'rgba(255,190,100,.9)', textShadowRadius: 14, marginTop: 6 },
  store: { borderRadius: radius.xl, overflow: 'hidden', borderWidth: 1, borderColor: color.line, backgroundColor: '#fff', ...shadow },
  btns: { flexDirection: 'row', gap: 10, marginTop: 14 },
  foot: { marginTop: 36, paddingTop: 22, borderTopWidth: 1, borderTopColor: color.line, alignItems: 'center', gap: 4 },
});
