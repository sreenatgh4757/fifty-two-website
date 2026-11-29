import { Text, type TextProps } from 'react-native';

import { color, type } from '@/theme';

type Props = TextProps & { variant?: keyof typeof type; tone?: string };

/** All app text. Poppins at a fixed scale, and it still honours the phone's text-size setting (capped so layouts hold). */
export function T({ variant = 'body', tone = color.ink, style, ...rest }: Props) {
  return <Text maxFontSizeMultiplier={1.45} {...rest} style={[type[variant], { color: tone }, style]} />;
}
