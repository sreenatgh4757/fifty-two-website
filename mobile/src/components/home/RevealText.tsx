import { useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedStyle, useReducedMotion, type SharedValue } from 'react-native-reanimated';

import { color, font } from '@/theme';

/**
 * A paragraph whose words light up one by one as it scrolls through the screen.
 * Screen readers get the whole sentence at once; reduced motion shows it fully lit.
 */
export function RevealText({ text, scrollY, viewport, offsetY = 0, accent = [] }: {
  text: string; scrollY: SharedValue<number>; viewport: number; offsetY?: number; accent?: string[];
}) {
  const reduce = useReducedMotion();
  const [top, setTop] = useState(0);
  const words = text.split(' ');
  // Light the paragraph between "its top reaches 80% of the screen" and "its top reaches 35%".
  const start = offsetY + top - viewport * 0.8;
  const span = viewport * 0.45;
  const onLayout = (e: LayoutChangeEvent) => setTop(e.nativeEvent.layout.y);

  return (
    <View onLayout={onLayout} accessible accessibilityLabel={text} style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 7 }}>
      {words.map((w, i) => (
        <Word key={i} word={w} scrollY={scrollY} from={start + (span * i) / words.length} to={start + (span * (i + 3)) / words.length}
          lit={reduce} tone={accent.includes(w.replace(/[.,]/g, '')) ? color.copper : color.ink} />
      ))}
    </View>
  );
}

function Word({ word, scrollY, from, to, lit, tone }: { word: string; scrollY: SharedValue<number>; from: number; to: number; lit: boolean; tone: string }) {
  const s = useAnimatedStyle(() => ({ opacity: lit ? 1 : interpolate(scrollY.value, [from, to], [0.16, 1], Extrapolation.CLAMP) }));
  return <Animated.Text maxFontSizeMultiplier={1.3} style={[{ fontFamily: font.semibold, fontSize: 24, lineHeight: 32, letterSpacing: -0.3, color: tone }, s]}>{word}</Animated.Text>;
}
