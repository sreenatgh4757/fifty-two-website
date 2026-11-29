import { Asset } from 'expo-asset';
import { GLView, type ExpoWebGLRenderingContext } from 'expo-gl';
import { useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import * as THREE from 'three';

import { makeEaser, TEXTURE_MODULES, type StoryCanvasProps } from './common';
import { createStory, type Story, type StoryTextures } from './scene';

/**
 * expo-gl can't decode images through the DOM, but it uploads a texture straight from a local file
 * when given `{ localUri }`. three.js passes `image.data` through for data textures, so we use that.
 */
async function loadTextures(): Promise<StoryTextures> {
  const entries = await Promise.all(Object.entries(TEXTURE_MODULES).map(async ([k, mod]) => {
    const asset = await Asset.fromModule(mod).downloadAsync();
    const t = new THREE.Texture();
    t.image = { data: { localUri: asset.localUri }, width: asset.width ?? 256, height: asset.height ?? 256 };
    (t as unknown as { isDataTexture: boolean }).isDataTexture = true;
    t.flipY = true;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.needsUpdate = true;
    return [k, t] as const;
  }));
  return Object.fromEntries(entries) as StoryTextures;
}

/** three.js expects a few browser canvas/WebGL details that expo-gl doesn't provide; fill them in. */
function rendererFor(gl: ExpoWebGLRenderingContext) {
  const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
  const canvas = { width: w, height: h, style: {}, clientWidth: w, clientHeight: h, addEventListener() {}, removeEventListener() {}, getContext: () => gl } as unknown as HTMLCanvasElement;
  const anyGl = gl as unknown as Record<string, unknown> & WebGL2RenderingContext;
  if (!anyGl.getContextAttributes || !gl.getContextAttributes()) {
    anyGl.getContextAttributes = (() => ({ alpha: true, antialias: false, depth: true, stencil: true, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'default', failIfMajorPerformanceCaveat: false, desynchronized: false })) as never;
  }
  const pixelStorei = gl.pixelStorei.bind(gl);
  anyGl.pixelStorei = ((p: number, v: number) => {
    // expo-gl warns on these browser-only flags; the flip flag is supported and must pass through.
    if (p === gl.UNPACK_COLORSPACE_CONVERSION_WEBGL || p === gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL) return;
    pixelStorei(p, v);
  }) as never;
  const renderer = new THREE.WebGLRenderer({ canvas, context: gl as unknown as WebGL2RenderingContext, antialias: false, alpha: true });
  renderer.setPixelRatio(1);
  renderer.setSize(w, h, false);
  return { renderer, w, h };
}

/** iOS / Android: three.js on an expo-gl surface. Lighter lighting (no environment map) for older GPUs. */
export function StoryCanvas({ progress, active, reduceMotion, onReady, onError }: StoryCanvasProps) {
  const story = useRef<Story | null>(null);
  const raf = useRef(0);
  const activeRef = useRef(active);
  useEffect(() => { activeRef.current = active; }, [active]);

  useEffect(() => () => { cancelAnimationFrame(raf.current); story.current?.dispose(); story.current = null; }, []);

  const onContextCreate = async (gl: ExpoWebGLRenderingContext) => {
    try {
      const { renderer, w, h } = rendererFor(gl);
      const tex = await loadTextures();
      const s = createStory(renderer, tex, { envMap: false, reduceMotion });
      s.resize(w, h);
      story.current = s;
      const ease = makeEaser(progress, reduceMotion);
      const t0 = Date.now();
      let ready = false;
      const loop = () => {
        raf.current = requestAnimationFrame(loop);
        if (!activeRef.current && ready) return;
        s.render(ease(), (Date.now() - t0) / 1000);
        gl.endFrameEXP();
        if (!ready) { ready = true; onReady(); }
      };
      loop();
    } catch (e) {
      onError(e);
    }
  };

  return <GLView style={StyleSheet.absoluteFill} onContextCreate={onContextCreate} pointerEvents="none" />;
}
