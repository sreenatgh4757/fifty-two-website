import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { create } from 'zustand';

type Feedback = { message: string | null; id: number; show: (m: string) => void; hide: () => void };

/** One toast at a time, at the top of the screen, confirming each add. */
export const useFeedback = create<Feedback>(set => ({
  message: null,
  id: 0,
  show: message => set(s => ({ message, id: s.id + 1 })),
  hide: () => set({ message: null }),
}));

export function tapHaptic() {
  if (Platform.OS === 'web') return;
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

export function addedHaptic() {
  if (Platform.OS === 'web') return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}
