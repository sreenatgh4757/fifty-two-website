import { Image } from 'expo-image';
import { View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';

import { ILLUSTRATIONS, type IllustrationName } from '@/data/illustrations';
import { color } from '@/theme';

/**
 * A food or drink drawing on its tinted tile. Pass `size` for a square tile, or leave it out and size the
 * tile with `style` (it then fills that box). When the owner supplies real photos, add a `photo` field to
 * the item and render it here instead.
 */
export function Illustration({ name = 'egg', size, radius = 16, inset = 0.82, round, style }: {
  name?: IllustrationName; size?: number; radius?: number; inset?: number; round?: boolean; style?: StyleProp<ViewStyle>;
}) {
  const box = size ? { width: size, height: size } : null;
  const img: DimensionValue = `${Math.round(inset * 100)}%`;
  return (
    <View
      style={[box, { borderRadius: round && size ? size / 2 : radius, backgroundColor: color.tint, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }, style]}>
      <Image source={ILLUSTRATIONS[name]} style={{ width: img, height: img }} contentFit="contain" accessible={false} />
    </View>
  );
}
