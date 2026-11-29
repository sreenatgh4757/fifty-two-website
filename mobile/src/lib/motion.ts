import { Platform } from 'react-native';

/** The native animation driver exists on iOS and Android only; on web Animated runs in JS. */
export const NATIVE_DRIVER = Platform.OS !== 'web';
