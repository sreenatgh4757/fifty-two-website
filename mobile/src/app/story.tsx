import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { T } from '@/components/T';
import { Tap } from '@/components/Tap';
import { BY_ID, money } from '@/data/menu';
import { StoryCanvas } from '@/story/StoryCanvas';
import { color, font, space } from '@/theme';
import { NATIVE_DRIVER } from '@/lib/motion';

/** The story scrolls through this many screen heights (as on the website: 9 screens, 8 of travel). */
const PAGES = 9;
const FADE = 0.022;
const BIG = 'FIFTY-TWO · COFFEE WITH CHARACTER ·';

type Cap = { a: number; b: number; step?: string; title?: string; lede?: string; word?: boolean; final?: boolean };
// Caption windows match the 3D timeline (see ../CLAUDE.md §6).
const CAPS: Cap[] = [
  { a: 0, b: 0.125, step: 'Bad Hand Coffee, Shaka blend', title: 'It starts with the bean.', lede: 'Hand roasted in Bournemouth. Notes of chocolate, orange and molasses.' },
  { a: 0.145, b: 0.285, step: 'Step 1: the bean', title: 'Then the beans find their way into your cup.' },
  { a: 0.3, b: 0.43, word: true },
  { a: 0.44, b: 0.52, step: 'Step 2: the cup', title: 'Lid off.', lede: "Let's make you a flat white." },
  { a: 0.535, b: 0.635, step: 'Step 3: the machine', title: 'Made to order, shot by shot.' },
  { a: 0.645, b: 0.755, step: 'Step 4: espresso', title: 'Espresso first.', lede: 'Dark and rich, with a layer of crema.' },
  { a: 0.765, b: 0.865, step: 'Step 5: milk', title: 'Then silky steamed milk.', lede: 'Poured slowly, finished with a heart.' },
  { a: 0.885, b: 1.01, step: 'Step 6: ready', title: 'Your flat white is ready.', final: true },
];

const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

export default function Story() {
  const insets = useSafeAreaInsets();
  const reduce = useReducedMotion();
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [atEnd, setAtEnd] = useState(false);
  const [focused, setFocused] = useState(true);
  const [scrollY] = useState(() => new Animated.Value(0));
  const progress = useRef(0);

  useFocusEffect(useCallback(() => { setFocused(true); return () => setFocused(false); }, []));

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width !== box.w || height !== box.h) setBox({ w: width, h: height });
  };

  const R = Math.max(1, box.h * (PAGES - 1)); // scroll travel in px
  const at = (p: number) => p * R;
  // Captions animate on the native thread straight from scrollY; the 3D scene reads `progress`.
  const [onScroll] = useState(() => Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: NATIVE_DRIVER }));
  useEffect(() => {
    const id = scrollY.addListener(({ value }) => {
      const p = Math.min(1, Math.max(0, value / R));
      progress.current = p;
      const end = p > 0.88;
      setAtEnd(prev => (prev === end ? prev : end));
    });
    return () => scrollY.removeListener(id);
  }, [scrollY, R]);

  const bigSize = box.h * 0.4;
  const bigWidth = BIG.length * bigSize * 0.6;

  return (
    <View style={styles.screen} onLayout={onLayout}>
      {box.h > 0 && (
        <>
          <Svg pointerEvents="none" style={StyleSheet.absoluteFill} width={box.w} height={box.h}>
            <Defs>
              <RadialGradient id="glow" cx="50%" cy="45%" rx="60%" ry="35%"><Stop offset="0" stopColor="#2A1A10" /><Stop offset="0.48" stopColor="#170F0B" /><Stop offset="1" stopColor={color.night} /></RadialGradient>
            </Defs>
            <Rect x={0} y={0} width={box.w} height={box.h} fill="url(#glow)" />
          </Svg>

          {/* backdrop: the shop's pressed copper ceiling fades in behind the machine */}
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: scrollY.interpolate({ inputRange: [at(0.52), at(0.62), at(0.88), at(0.96)], outputRange: [0, 0.5, 0.5, 0], extrapolate: 'clamp' }) }]}>
            <Image source={require('@/assets/photos/ceiling.webp')} style={[StyleSheet.absoluteFill, { transform: [{ scale: 1.1 }] }]} contentFit="cover" blurRadius={3} />
            <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(17,12,9,.45)' }]} />
          </Animated.View>

          {/* big outline type drifting past behind the beans */}
          <Animated.View pointerEvents="none" style={{
            position: 'absolute', top: box.h * 0.5 - bigSize * 0.62, left: 0,
            opacity: scrollY.interpolate({ inputRange: [at(0.4), at(0.5)], outputRange: [1, 0], extrapolate: 'clamp' }),
            transform: [{ translateX: scrollY.interpolate({ inputRange: [0, at(0.46)], outputRange: [box.w * 0.12, -(bigWidth - box.w * 0.4)], extrapolate: 'clamp' }) }],
          }}>
            <Svg width={bigWidth} height={bigSize * 1.1}>
              <SvgText x={0} y={bigSize * 0.9} fontSize={bigSize} fontWeight="700" fontFamily={font.bold} fill="none" stroke="rgba(203,137,91,.40)" strokeWidth={1.2}>{BIG}</SvgText>
            </Svg>
          </Animated.View>

          {failed ? (
            <Image source={require('@/assets/photos/cup.png')} style={styles.fallback} contentFit="contain" accessibilityLabel="The Fifty-Two kraft takeaway cup" />
          ) : (
            <StoryCanvas progress={progress} active={focused} reduceMotion={reduce} onReady={() => setReady(true)} onError={() => { setFailed(true); setReady(true); }} />
          )}

          <Svg pointerEvents="none" style={StyleSheet.absoluteFill} width={box.w} height={box.h}>
            <Defs>
              <LinearGradient id="top" x1="0" y1="0" x2="0" y2="1"><Stop offset="0.14" stopColor={color.night} stopOpacity={1} /><Stop offset="0.5" stopColor={color.night} stopOpacity={0.78} /><Stop offset="1" stopColor={color.night} stopOpacity={0} /></LinearGradient>
              <LinearGradient id="bot" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={color.night} stopOpacity={0} /><Stop offset="0.5" stopColor={color.night} stopOpacity={0.75} /><Stop offset="0.92" stopColor={color.night} stopOpacity={1} /></LinearGradient>
            </Defs>
            <Rect x={0} y={0} width={box.w} height={box.h * 0.42} fill="url(#top)" />
            <Rect x={0} y={box.h * 0.64} width={box.w} height={box.h * 0.36} fill="url(#bot)" />
          </Svg>
        </>
      )}

      {!ready && (
        <View style={styles.loading} accessibilityLiveRegion="polite">
          <ActivityIndicator color={color.copperHi} />
          <T variant="small" tone={color.creamDim}>Warming up the machine…</T>
        </View>
      )}

      {/* The scroll surface that drives everything. Its content is empty; the story is drawn underneath. */}
      <Animated.ScrollView
        style={StyleSheet.absoluteFill}
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        accessibilityLabel="From bean to cup. Scroll to play the story.">
        <View style={{ height: box.h * PAGES }} />
      </Animated.ScrollView>

      {box.h > 0 && CAPS.map((c, i) => {
        const inA = c.a <= 0 ? [at(-1), at(0)] : [at(c.a), at(c.a + FADE)];
        const outB = c.b >= 1 ? [at(1.5), at(2)] : [at(c.b - FADE), at(c.b)];
        const opacity = scrollY.interpolate({ inputRange: [inA[0], inA[1], outB[0], outB[1]], outputRange: [c.a <= 0 ? 1 : 0, 1, 1, 0], extrapolate: 'clamp' });
        const translateY = scrollY.interpolate({ inputRange: [inA[0], inA[1], outB[0], outB[1]], outputRange: [c.a <= 0 ? 0 : 24, 0, 0, -24], extrapolate: 'clamp' });
        return (
          <Animated.View key={i} pointerEvents={c.final && atEnd ? 'box-none' : 'none'} style={[StyleSheet.absoluteFill, { opacity, transform: [{ translateY }] }]}>
            {c.word ? (
              <View style={[styles.ct, { top: insets.top + 96, alignItems: 'center' }]}>
                <T style={styles.word}>FIFTY-TWO</T>
                <T variant="label" tone={color.copperHi} style={{ letterSpacing: 1.5 }}>Coffee with character</T>
              </View>
            ) : (
              <View style={[styles.ct, { top: insets.top + 82 }]}>
                {c.step ? <T variant="label" tone={color.copperHi}>{c.step}</T> : null}
                {c.title ? <T style={styles.h}>{c.title}</T> : null}
                {c.lede ? <T tone={color.creamDim} style={{ maxWidth: 300 }}>{c.lede}</T> : null}
              </View>
            )}
            {c.word ? (
              <View style={[styles.cb, { bottom: insets.bottom + 34 }]}><T tone={color.creamDim} style={{ textAlign: 'center' }}>52 St Swithun&apos;s Road, Bournemouth.</T></View>
            ) : null}
            {c.final ? (
              <View style={[styles.cb, { bottom: insets.bottom + 34 }]} pointerEvents="box-none">
                <View style={styles.prices}>
                  {(['flatwhite', 'latte', 'cappuccino'] as const).map(id => (
                    <T key={id} variant="small" tone={color.creamDim} style={{ fontSize: 14 }}>
                      {BY_ID[id].name} <T variant="label" tone="#fff">{money(BY_ID[id].price!)}</T>
                    </T>
                  ))}
                </View>
                <View style={styles.btns} pointerEvents="box-none">
                  <Button label="Order a flat white" onPress={() => router.push({ pathname: '/item/[id]', params: { id: 'flatwhite' } })} />
                  <Button label="See the menu" kind="ghostDark" onPress={() => router.navigate('/menu')} />
                </View>
              </View>
            ) : null}
          </Animated.View>
        );
      })}

      {box.h > 0 && (
        <>
          <View style={[styles.rail, { top: box.h / 2 - 60 }]} pointerEvents="none">
            <Animated.View style={[styles.railFill, { transform: [{ translateY: scrollY.interpolate({ inputRange: [0, R], outputRange: [-120, 0], extrapolate: 'clamp' }) }] }]} />
          </View>
          <Animated.View pointerEvents="none" style={[styles.hint, { bottom: insets.bottom + 28, opacity: scrollY.interpolate({ inputRange: [at(0.01), at(0.05)], outputRange: [1, 0], extrapolate: 'clamp' }) }]}>
            <T variant="meta" tone={color.creamDim} style={{ letterSpacing: 2 }}>Scroll</T>
            <View style={styles.hintLine} />
          </Animated.View>
        </>
      )}

      <View style={[styles.bar, { paddingTop: insets.top + 10 }]} pointerEvents="box-none">
        <Tap style={styles.x} onPress={close} accessibilityRole="button" accessibilityLabel="Close the story"><Icon name="x" color="#fff" /></Tap>
        <T variant="label" tone="#fff">From bean to cup</T>
        <View style={{ width: 44 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.night, overflow: 'hidden' },
  fallback: { position: 'absolute', left: '21%', right: '21%', top: '30%', bottom: '24%' },
  loading: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', gap: 12 },
  ct: { position: 'absolute', left: space.gutter, right: space.gutter, gap: 10 },
  cb: { position: 'absolute', left: space.gutter, right: space.gutter, gap: 14 },
  h: { fontFamily: font.bold, fontSize: 30, lineHeight: 35, color: color.cream },
  word: { fontFamily: font.bold, fontSize: 40, lineHeight: 44, letterSpacing: 8, color: color.cream },
  prices: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 4 },
  btns: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  rail: { position: 'absolute', right: 8, width: 2, height: 120, borderRadius: 2, backgroundColor: 'rgba(244,234,221,.14)', overflow: 'hidden' },
  railFill: { width: 2, height: 120, backgroundColor: color.copperHi },
  hint: { position: 'absolute', alignSelf: 'center', alignItems: 'center', gap: 8 },
  hintLine: { width: 1, height: 30, backgroundColor: color.copperHi, opacity: 0.7 },
  bar: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.gutter, paddingBottom: 10 },
  x: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,.12)', alignItems: 'center', justifyContent: 'center' },
});
