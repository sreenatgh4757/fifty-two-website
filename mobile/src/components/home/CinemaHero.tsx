import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useCallback, useEffect } from 'react';
import { Image as RNImage, Platform, StyleSheet, View } from 'react-native';
import Animated, {
  Easing, Extrapolation, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue,
  withRepeat, withTiming, type SharedValue,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';

import { AddControl } from '@/components/AddControl';
import { Button } from '@/components/Button';
import { T } from '@/components/T';
import { BY_ID, money } from '@/data/menu';
import type { Status } from '@/lib/hours';
import { color, font, radius, space } from '@/theme';

/** Long, soft "film title" ease-out (quartic). A worklet, so it runs on the UI thread. */
const EASE = (t: number) => { 'worklet'; return 1 - Math.pow(1 - t, 4); };
const TITLE = ['Coffee', 'with', 'character.'];

/**
 * The opening shot: the owner's own clip of walking up to the door, slowed slightly, with a slow push-in,
 * film grain and a vignette. The greeting and title rise out of masks like film titles, then the actions
 * and a frosted "today" card arrive. Scrolling pushes the film back and darkens it.
 */
export function CinemaHero({ height, scrollY, status, greeting }: { height: number; scrollY: SharedValue<number>; status: Status; greeting: string }) {
  const reduce = useReducedMotion();
  const intro = useSharedValue(reduce ? 1 : 0); // 0 → 1 over the opening sequence
  const drift = useSharedValue(0); // slow Ken Burns push, forever
  const grain = useSharedValue(0);

  const player = useVideoPlayer(require('@/assets/photos/inside.mp4'), p => { p.loop = true; p.muted = true; p.playbackRate = 0.85; });
  useFocusEffect(useCallback(() => {
    if (!reduce) player.play();
    return () => player.pause();
  }, [player, reduce]));

  useEffect(() => {
    if (reduce) { intro.value = 1; return; }
    intro.value = withTiming(1, { duration: 2600, easing: Easing.linear });
    drift.value = withRepeat(withTiming(1, { duration: 16000, easing: Easing.inOut(Easing.quad) }), -1, true);
    grain.value = withRepeat(withTiming(1, { duration: 480, easing: Easing.linear }), -1, false);
  }, [reduce, intro, drift, grain]);

  // Film: fades up from black while pushing in, then parallaxes away under the page on scroll.
  const film = useAnimatedStyle(() => {
    const open = interpolate(intro.value, [0, 0.45], [0, 1], Extrapolation.CLAMP);
    return {
      opacity: open,
      transform: [
        { translateY: scrollY.value * 0.45 },
        { scale: (1.16 - 0.12 * EASE(open)) + drift.value * 0.05 + interpolate(scrollY.value, [0, height], [0, 0.08], Extrapolation.CLAMP) },
      ],
    };
  });
  const dusk = useAnimatedStyle(() => ({ opacity: interpolate(scrollY.value, [0, height * 0.8], [0, 0.65], Extrapolation.CLAMP) }));
  const grainStyle = useAnimatedStyle(() => {
    const k = Math.floor(grain.value * 6); // six fixed offsets, stepped, like real film grain
    return { transform: [{ translateX: ((k * 37) % 60) - 30 }, { translateY: ((k * 53) % 60) - 30 }] };
  });
  // Title block drifts up a little faster than the film as you scroll, then fades.
  const copy = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [0, height * 0.45], [1, 0], Extrapolation.CLAMP),
    transform: [{ translateY: scrollY.value * -0.15 }],
  }));

  const pick = BY_ID.flatwhite;

  return (
    <View style={{ height, backgroundColor: '#0D0806', overflow: 'hidden' }}>
      <Animated.View style={[StyleSheet.absoluteFill, film]}>
        <Image source={require('@/assets/photos/inside-poster.webp')} style={StyleSheet.absoluteFill} contentFit="cover" accessible={false} />
        <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls={false} pointerEvents="none" />
      </Animated.View>

      {/* grade: warm vignette, top shade for the header, deep bottom for the words */}
      <Svg style={StyleSheet.absoluteFill} pointerEvents="none" width="100%" height="100%">
        <Defs>
          <RadialGradient id="vig" cx="50%" cy="42%" rx="80%" ry="62%">
            <Stop offset="0.55" stopColor="#0D0806" stopOpacity={0} />
            <Stop offset="1" stopColor="#0D0806" stopOpacity={0.75} />
          </RadialGradient>
          <LinearGradient id="grade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#0D0806" stopOpacity={0.55} />
            <Stop offset="0.22" stopColor="#0D0806" stopOpacity={0} />
            <Stop offset="0.42" stopColor="#1A0F09" stopOpacity={0.12} />
            <Stop offset="0.78" stopColor="#1A0F09" stopOpacity={0.82} />
            <Stop offset="1" stopColor="#0D0806" stopOpacity={0.96} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#vig)" />
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#grade)" />
      </Svg>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#0D0806' }, dusk]} />
      <Animated.View pointerEvents="none" style={[styles.grain, grainStyle]}>
        <RNImage source={require('@/assets/images/grain.png')} resizeMode="repeat" style={{ width: '100%', height: '100%', opacity: 0.55 }} />
      </Animated.View>

      <Animated.View style={[styles.copy, { paddingBottom: 18 }, copy]}>
        <MaskLine intro={intro} at={0.22} size={20} lineHeight={28} style={{ fontFamily: font.medium, color: 'rgba(255,245,230,.86)' }} words={[greeting + '.']} />
        <MaskLine intro={intro} at={0.3} size={44} lineHeight={48} style={{ fontFamily: font.bold, color: '#FFF8EE', letterSpacing: -1 }} words={TITLE} header />
        <Fade intro={intro} at={0.52}>
          <T tone="rgba(255,245,230,.82)" style={{ maxWidth: 320, marginTop: 10 }}>
            All day breakfast, Bad Hand coffee and a covered terrace at 52 St Swithun&apos;s Road, Bournemouth.
          </T>
        </Fade>
        <Fade intro={intro} at={0.6} style={styles.ctas}>
          <Button label="See the menu" kind="light" onPress={() => router.navigate('/menu')} />
          <Button label="Find us" kind="ghostDark" onPress={() => router.navigate('/visit')} />
        </Fade>
      </Animated.View>

      <Fade intro={intro} at={0.7} rise={40} style={[styles.cardWrap, { bottom: 18 }]}>
        <BlurView intensity={38} tint="dark" experimentalBlurMethod="dimezisBlurView" style={styles.card}>
          <View style={styles.cardRow}>
            <Image source={require('@/assets/photos/cup.png')} style={{ width: 44, height: 66 }} contentFit="contain" accessible={false} />
            <View style={{ flex: 1 }}>
              <T variant="meta" tone={color.copperHi} style={{ fontFamily: font.semibold }}>Today&apos;s pick</T>
              <T variant="item" tone="#fff">{pick.name}</T>
              <T variant="small" tone="rgba(255,255,255,.75)">{money(pick.price!)}, made with Shaka</T>
            </View>
            <AddControl item={pick} />
          </View>
          <View style={styles.divider} />
          <View style={[styles.cardRow, { gap: 10 }]}>
            <View style={[styles.dot, { backgroundColor: status.open ? '#7DDB94' : color.copperHi }]} />
            <T variant="small" tone="rgba(255,255,255,.85)" style={{ flex: 1 }}>{status.detail}</T>
          </View>
        </BlurView>
      </Fade>
    </View>
  );
}

/** Words rise one after another out of an invisible mask, like an opening title. */
function MaskLine({ words, intro, at, size, lineHeight, style, header }: {
  words: string[]; intro: SharedValue<number>; at: number; size: number; lineHeight: number; style: object; header?: boolean;
}) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: size * 0.26 }} accessible accessibilityRole={header ? 'header' : 'text'} accessibilityLabel={words.join(' ')}>
      {words.map((w, i) => <MaskWord key={i} word={w} intro={intro} at={at + i * 0.045} size={size} lineHeight={lineHeight} style={style} />)}
    </View>
  );
}

function MaskWord({ word, intro, at, size, lineHeight, style }: { word: string; intro: SharedValue<number>; at: number; size: number; lineHeight: number; style: object }) {
  const s = useAnimatedStyle(() => {
    const t = EASE(interpolate(intro.value, [at, at + 0.3], [0, 1], Extrapolation.CLAMP));
    return { transform: [{ translateY: (1 - t) * lineHeight * 1.05 }, { rotate: `${(1 - t) * 4}deg` }], opacity: 0.2 + t * 0.8 };
  });
  return (
    <View style={{ overflow: 'hidden', height: lineHeight + 6, paddingTop: 2 }}>
      <Animated.Text maxFontSizeMultiplier={1.3} style={[{ fontSize: size, lineHeight }, style, s]}>{word}</Animated.Text>
    </View>
  );
}

function Fade({ intro, at, rise = 14, style, children }: { intro: SharedValue<number>; at: number; rise?: number; style?: object; children: React.ReactNode }) {
  const s = useAnimatedStyle(() => {
    const t = EASE(interpolate(intro.value, [at, at + 0.28], [0, 1], Extrapolation.CLAMP));
    return { opacity: t, transform: [{ translateY: (1 - t) * rise }] };
  });
  return <Animated.View style={[style, s]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  grain: { position: 'absolute', top: -40, left: -40, right: -40, bottom: -40, opacity: Platform.OS === 'web' ? 0.5 : 0.6 },
  copy: { position: 'absolute', left: space.gutter, right: space.gutter, bottom: 196, gap: 2 },
  ctas: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 18 },
  cardWrap: { position: 'absolute', left: 14, right: 14 },
  card: { borderRadius: radius.lg, overflow: 'hidden', padding: 14, backgroundColor: 'rgba(36,23,15,.45)', borderWidth: 1, borderColor: 'rgba(255,240,220,.14)' },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  divider: { height: 1, backgroundColor: 'rgba(255,240,220,.14)', marginVertical: 12 },
});

