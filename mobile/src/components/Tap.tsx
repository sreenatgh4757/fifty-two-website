import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

type Props = Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle>; pressedScale?: number };

/**
 * A pressable that gives instant feedback: a small press-in scale and dim.
 * Expands the hit area so even compact controls meet the 44 pt minimum.
 */
export function Tap({ style, pressedScale = 0.97, hitSlop = 8, ...rest }: Props) {
  return (
    <Pressable
      hitSlop={hitSlop}
      {...rest}
      style={({ pressed }) => [style, pressed && { transform: [{ scale: pressedScale }], opacity: 0.92 }]}
    />
  );
}
