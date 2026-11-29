import { Asset } from 'expo-asset';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

import { makeEaser, TEXTURE_MODULES, type StoryCanvasProps } from './common';
import { createStory, type Story, type StoryTextures } from './scene';

async function loadTextures(): Promise<StoryTextures> {
  const loader = new THREE.TextureLoader();
  const entries = await Promise.all(Object.entries(TEXTURE_MODULES).map(async ([k, mod]) => [k, await loader.loadAsync(Asset.fromModule(mod).uri)] as const));
  return Object.fromEntries(entries) as StoryTextures;
}

/** Web: three.js on a regular <canvas>, with the full environment-map lighting. */
export function StoryCanvas({ progress, active, reduceMotion, onReady, onError }: StoryCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const story = useRef<Story | null>(null);
  const activeRef = useRef(active);
  useEffect(() => { activeRef.current = active; }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    let raf = 0, dead = false;
    const ease = makeEaser(progress, reduceMotion);
    const t0 = performance.now();

    (async () => {
      try {
        const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        const tex = await loadTextures();
        if (dead) return;
        const s = createStory(renderer, tex, { envMap: true, reduceMotion });
        story.current = s;
        const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (w && h) { renderer.setSize(w, h, false); s.resize(w, h); } };
        size();
        window.addEventListener('resize', size);
        let ready = false;
        const loop = () => {
          raf = requestAnimationFrame(loop);
          if (!activeRef.current && ready) return;
          s.render(ease(), (performance.now() - t0) / 1000);
          if (!ready) { ready = true; onReady(); }
        };
        loop();
        return () => window.removeEventListener('resize', size);
      } catch (e) {
        onError(e);
      }
    })();

    return () => { dead = true; cancelAnimationFrame(raf); story.current?.dispose(); story.current = null; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return <canvas ref={canvasRef} aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }} />;
}
