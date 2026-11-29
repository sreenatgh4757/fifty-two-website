import type { MutableRefObject } from 'react';

export const TEXTURE_MODULES = {
  sleeve: require('@/assets/story/sleeve.png'),
  dial: require('@/assets/story/dial.png'),
  mark: require('@/assets/story/mark.png'),
  espresso: require('@/assets/story/espresso.png'),
  latte: require('@/assets/story/latte.png'),
  soft: require('@/assets/story/soft.png'),
  shadow: require('@/assets/story/shadow.png'),
} as const;

export type StoryCanvasProps = {
  /** Target progress 0–1 from the scroll position; the canvas eases towards it. */
  progress: MutableRefObject<number>;
  /** Only render while the story screen is focused. */
  active: boolean;
  reduceMotion: boolean;
  onReady: () => void;
  /** WebGL unavailable or failed: the screen shows the cup photo instead. */
  onError: (e: unknown) => void;
};

/** Eases the drawn progress towards the scroll target so fast flicks still look smooth. */
export function makeEaser(progress: MutableRefObject<number>, reduceMotion: boolean) {
  let p = progress.current, last = Date.now();
  return () => {
    const now = Date.now(), dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const target = progress.current;
    p = reduceMotion ? target : p + (target - p) * (1 - Math.exp(-dt * 7));
    if (Math.abs(target - p) < 0.00005) p = target;
    return p;
  };
}
