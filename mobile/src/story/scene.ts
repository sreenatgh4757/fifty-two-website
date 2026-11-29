// The "bean to cup" 3D scene, ported from the website's three.js module (../index.html).
// Platform-neutral: StoryCanvas(.web).tsx creates the renderer and loads textures, this builds and animates.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type StoryTextures = Record<'sleeve' | 'dial' | 'mark' | 'espresso' | 'latte' | 'soft' | 'shadow', THREE.Texture>;

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a), 0, 1);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Beans in the swarm. Lower this if the story stutters on older Android phones. */
export const BEANS = 240;

export function createStory(renderer: THREE.WebGLRenderer, tex: StoryTextures, opts: { envMap: boolean; reduceMotion: boolean }) {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.96;
  renderer.setClearColor(0x000000, 0);

  for (const k of ['sleeve', 'dial', 'espresso', 'latte'] as const) tex[k].colorSpace = THREE.SRGBColorSpace;
  const aniso = renderer.capabilities.getMaxAnisotropy();
  tex.sleeve.anisotropy = aniso;

  const scene = new THREE.Scene();
  if (opts.envMap) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    // RoomEnvironment is brighter than in three 0.160 (the website's version); this matches the website's look.
    scene.environmentIntensity = 0.5;
  }
  // Without an environment map metals render black, so make them less mirror-like and light more.
  const metal = (m: number) => (opts.envMap ? m : m * 0.45);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 120);

  /* lights: warm key like the edison bulbs, copper rim */
  scene.add(new THREE.HemisphereLight(0xffe3c4, 0x1a0e07, opts.envMap ? 0.45 : 1.1));
  const key = new THREE.DirectionalLight(0xffd3a2, 1.9); key.position.set(3.5, 6, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xff8f4d, 3.2); rim.position.set(-5, 3, -4); scene.add(rim);
  const rim2 = new THREE.DirectionalLight(0xffb27a, 1.4); rim2.position.set(5, 2, -3); scene.add(rim2);
  if (!opts.envMap) { const fill = new THREE.DirectionalLight(0xfff0e0, 1.2); fill.position.set(0, 2, 8); scene.add(fill); }

  let seed = 52;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* materials */
  const paperMat = new THREE.MeshStandardMaterial({ color: 0xEDE8DF, roughness: 0.78, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.45 });
  const sleeveMat = new THREE.MeshStandardMaterial({ map: tex.sleeve, roughness: 0.95, metalness: 0, envMapIntensity: 0.3 });
  const lidMat = new THREE.MeshPhysicalMaterial({ color: 0xF6F3EC, roughness: 0.38, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.4, side: THREE.DoubleSide });
  const holeMat = new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: 0.6 });
  const steel = new THREE.MeshStandardMaterial({ color: 0xdedad5, metalness: metal(1), roughness: 0.2, envMapIntensity: 1.15 });
  const brushed = new THREE.MeshStandardMaterial({ color: 0xc9c4be, metalness: metal(1), roughness: 0.34, envMapIntensity: 1 });
  const darkSteel = new THREE.MeshStandardMaterial({ color: 0x2c2724, metalness: metal(0.7), roughness: 0.38 });
  const copperM = new THREE.MeshStandardMaterial({ color: 0xC77D4C, metalness: metal(1), roughness: 0.3, envMapIntensity: 1.2 });
  const woodM = new THREE.MeshStandardMaterial({ color: 0x5b3320, roughness: 0.5, metalness: 0 });
  const blackM = new THREE.MeshStandardMaterial({ color: 0x15110f, roughness: 0.45, metalness: metal(0.25) });
  const espMat = new THREE.MeshStandardMaterial({ map: tex.espresso, roughness: 0.25, metalness: 0 });
  const latteMat = new THREE.MeshStandardMaterial({ map: tex.latte, roughness: 0.45, metalness: 0, transparent: true, opacity: 0, depthWrite: false, envMapIntensity: 0.3 });
  const streamMat = new THREE.MeshStandardMaterial({ color: 0x4a2410, roughness: 0.15, metalness: 0, emissive: 0x2a1006, emissiveIntensity: 0.4 });
  const milkMat = new THREE.MeshStandardMaterial({ color: 0xF7F0E6, roughness: 0.35, metalness: 0 });
  const shadowMat = new THREE.MeshBasicMaterial({ map: tex.shadow, transparent: true, depthWrite: false, opacity: 0.75 });

  type V3 = [number, number, number];
  function add(parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material | THREE.Material[], pos?: V3, rot?: V3) {
    const m = new THREE.Mesh(geo, mat); if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot); parent.add(m); return m;
  }

  /* the cup (rebuilt from the real Fifty-Two cup) */
  const H = 2.0, R0 = 0.58, R1 = 0.8;
  const rAt = (y: number) => R0 + (R1 - R0) * (y / H);
  const cup = new THREE.Group();
  const cupBody = new THREE.Group(); cup.add(cupBody);
  {
    const prof = [new THREE.Vector2(0.0001, 0), new THREE.Vector2(R0 - 0.03, 0), new THREE.Vector2(R0, 0.035)];
    for (let i = 1; i <= 24; i++) { const y = (H * i) / 24; prof.push(new THREE.Vector2(rAt(y), y)); }
    add(cupBody, new THREE.LatheGeometry(prof, 96), paperMat);
    add(cupBody, new THREE.TorusGeometry(R1 + 0.006, 0.032, 12, 96), paperMat, [0, H, 0], [Math.PI / 2, 0, 0]);
    const s0 = 0.27, s1 = 1.85;
    add(cupBody, new THREE.CylinderGeometry(rAt(s1) + 0.028, rAt(s0) + 0.028, s1 - s0, 128, 1, true, Math.PI, Math.PI * 2), sleeveMat, [0, (s0 + s1) / 2, 0]);
    const edge = new THREE.MeshStandardMaterial({ color: 0xBFA584, roughness: 0.9 });
    add(cupBody, new THREE.TorusGeometry(rAt(s1) + 0.028, 0.008, 6, 96), edge, [0, s1, 0], [Math.PI / 2, 0, 0]);
    add(cupBody, new THREE.TorusGeometry(rAt(s0) + 0.028, 0.008, 6, 96), edge, [0, s0, 0], [Math.PI / 2, 0, 0]);
  }
  const espDisc = add(cup, new THREE.CircleGeometry(1, 64), espMat, [0, 0.2, 0], [-Math.PI / 2, 0, 0]);
  const latteDisc = add(cup, new THREE.CircleGeometry(1, 64), latteMat, [0, 0.2, 0], [-Math.PI / 2, 0, 0]);
  espDisc.visible = false; latteDisc.visible = false;
  const lid = new THREE.Group(); lid.position.y = H; cup.add(lid);
  {
    const lp = [[0.0001, 0.125], [0.5, 0.125], [0.56, 0.13], [0.6, 0.16], [0.655, 0.188], [0.735, 0.188], [0.785, 0.155], [0.805, 0.11], [0.845, 0.08], [0.86, 0.04], [0.858, -0.03], [0.838, -0.05]].map(a => new THREE.Vector2(a[0], a[1]));
    add(lid, new THREE.LatheGeometry(lp, 96), lidMat);
    const hole = add(lid, new THREE.CapsuleGeometry(0.022, 0.1, 4, 10), holeMat, [0, 0.19, 0.695], [0, 0, Math.PI / 2]);
    hole.scale.set(1, 1, 0.4);
  }
  const cupShadow = add(scene, new THREE.PlaneGeometry(1, 1), shadowMat, [0, 0, 0], [-Math.PI / 2, 0, 0]);
  scene.add(cup);

  /* espresso machine (stainless with copper, like the shop) */
  const machine = new THREE.Group();
  {
    add(machine, new RoundedBoxGeometry(3.3, 0.32, 2.3, 4, 0.08), blackM, [0, 0.16, 0]);
    add(machine, new RoundedBoxGeometry(1.8, 0.12, 1.05, 3, 0.04), steel, [0, 0.38, 0.98]);
    for (let i = 0; i < 8; i++) add(machine, new THREE.BoxGeometry(1.6, 0.018, 0.035), darkSteel, [0, 0.448, 0.58 + i * 0.11]);
    add(machine, new RoundedBoxGeometry(3.1, 2.3, 2.0, 5, 0.15), brushed, [0, 1.47, -0.12]);
    add(machine, new RoundedBoxGeometry(2.86, 0.62, 0.08, 3, 0.03), copperM, [0, 2.3, 0.9]);
    add(machine, new THREE.CylinderGeometry(0.035, 0.035, 2.8, 16), steel, [0, 2.72, 0.72], [0, 0, Math.PI / 2]);
    add(machine, new THREE.CylinderGeometry(0.035, 0.035, 2.8, 16), steel, [0, 2.72, -0.95], [0, 0, Math.PI / 2]);
    for (const x of [-1.38, 1.38]) {
      add(machine, new THREE.CylinderGeometry(0.035, 0.035, 1.67, 16), steel, [x, 2.72, -0.115], [Math.PI / 2, 0, 0]);
      add(machine, new THREE.CylinderGeometry(0.03, 0.03, 0.12, 12), steel, [x, 2.66, 0.72]);
      add(machine, new THREE.CylinderGeometry(0.03, 0.03, 0.12, 12), steel, [x, 2.66, -0.95]);
    }
    add(machine, new THREE.CylinderGeometry(0.235, 0.235, 0.07, 48), [steel, new THREE.MeshStandardMaterial({ map: tex.dial, roughness: 0.3 }), steel], [-0.95, 2.3, 0.97], [Math.PI / 2, 0, 0]);
    add(machine, new THREE.TorusGeometry(0.235, 0.025, 10, 48), steel, [-0.95, 2.3, 1.005]);
    add(machine, new THREE.PlaneGeometry(0.46, 0.46), new THREE.MeshStandardMaterial({ map: tex.mark, transparent: true, roughness: 0.4, metalness: metal(0.6), color: 0x8a4a28 }), [0.95, 2.3, 0.945]);
    add(machine, new RoundedBoxGeometry(0.82, 0.42, 0.55, 3, 0.07), steel, [0, 1.98, 1.02]);
    add(machine, new THREE.CylinderGeometry(0.34, 0.37, 0.22, 48), steel, [0, 1.73, 1.12]);
    add(machine, new THREE.CylinderGeometry(0.335, 0.29, 0.17, 48), steel, [0, 1.555, 1.12]);
    for (const x of [-0.085, 0.085]) add(machine, new THREE.CylinderGeometry(0.036, 0.022, 0.13, 14), steel, [x, 1.41, 1.12]);
    add(machine, new THREE.CylinderGeometry(0.045, 0.045, 0.3, 16), steel, [0, 1.54, 1.52], [Math.PI / 2 + 0.1, 0, 0]);
    add(machine, new THREE.CylinderGeometry(0.078, 0.062, 0.92, 24), woodM, [0, 1.48, 2.1], [Math.PI / 2 + 0.12, 0, 0]);
    for (let i = 0; i < 4; i++) add(machine, new THREE.CylinderGeometry(0.045, 0.045, 0.04, 20), darkSteel, [-0.24 + i * 0.16, 2.06, 1.3], [Math.PI / 2, 0, 0]);
    const wand = new THREE.CatmullRomCurve3([new THREE.Vector3(1.12, 1.85, 0.88), new THREE.Vector3(1.18, 1.86, 1.2), new THREE.Vector3(1.24, 1.6, 1.36), new THREE.Vector3(1.28, 1.0, 1.42)]);
    add(machine, new THREE.TubeGeometry(wand, 40, 0.036, 12, false), steel);
    add(machine, new THREE.SphereGeometry(0.045, 12, 10), steel, [1.28, 1.0, 1.42]);
    add(machine, new THREE.CylinderGeometry(0.1, 0.1, 0.14, 24), blackM, [1.12, 1.85, 0.93], [Math.PI / 2, 0, 0]);
    const hw = new THREE.CatmullRomCurve3([new THREE.Vector3(-1.12, 1.85, 0.88), new THREE.Vector3(-1.16, 1.84, 1.18), new THREE.Vector3(-1.2, 1.5, 1.3)]);
    add(machine, new THREE.TubeGeometry(hw, 24, 0.036, 12, false), steel);
    add(machine, new THREE.CylinderGeometry(0.1, 0.1, 0.14, 24), blackM, [-1.12, 1.85, 0.93], [Math.PI / 2, 0, 0]);
    for (const x of [-1.45, 1.45]) for (const z of [-0.95, 0.95]) add(machine, new THREE.CylinderGeometry(0.08, 0.1, 0.06, 16), blackM, [x, -0.03, z]);
  }
  add(machine, new THREE.PlaneGeometry(4.6, 3.4), shadowMat.clone(), [0, -0.055, 0], [-Math.PI / 2, 0, 0]);
  machine.visible = false;
  scene.add(machine);

  /* spouts and streams */
  const spoutY = 1.345, cupSpot = new THREE.Vector3(0, 0.444, 1.12), frontSpot = new THREE.Vector3(0, 0.444, 2.95), cupSmall = 0.42;
  const streamGeo = new THREE.CylinderGeometry(1, 1, 1, 12, 1, true); streamGeo.translate(0, -0.5, 0);
  const streams = [-0.085, 0.085].map(x => { const m = add(scene, streamGeo, streamMat, [x, spoutY, 1.12]); m.visible = false; return m; });

  /* milk pitcher */
  const pitcher = new THREE.Group();
  {
    const inner = new THREE.Group(); pitcher.add(inner);
    const pp = [[0.0001, 0], [0.3, 0], [0.33, 0.04], [0.35, 0.35], [0.33, 0.62], [0.3, 0.74], [0.305, 0.8]].map(a => new THREE.Vector2(a[0], a[1]));
    add(inner, new THREE.LatheGeometry(pp, 64), new THREE.MeshStandardMaterial({ color: 0xe1ddd8, metalness: metal(1), roughness: 0.18, side: THREE.DoubleSide }));
    add(inner, new THREE.ConeGeometry(0.09, 0.2, 16, 1, true), steel, [-0.33, 0.76, 0], [0, 0, 1.25]);
    add(inner, new THREE.TorusGeometry(0.2, 0.035, 10, 24, Math.PI), steel, [0.34, 0.42, 0], [0, 0, -Math.PI / 2]);
    inner.position.set(0.42, -0.8, 0); // pivot at the spout tip so it pours left into the cup
  }
  pitcher.visible = false; pitcher.scale.setScalar(0.62);
  scene.add(pitcher);
  const milkStream = add(scene, streamGeo, milkMat); milkStream.visible = false;

  /* steam */
  const steam: THREE.Sprite[] = [];
  for (let i = 0; i < 26; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex.soft, color: 0xfff6ea, transparent: true, opacity: 0, depthWrite: false }));
    s.userData = { o: Math.random(), x: Math.random() - 0.5, sp: 0.7 + Math.random() * 0.6 };
    scene.add(s); steam.push(s);
  }

  /* dust motes in warm light */
  const dustN = 150, dustGeo = new THREE.BufferGeometry(), dustPos = new Float32Array(dustN * 3), dustSeed: number[] = [];
  for (let i = 0; i < dustN; i++) { dustPos[i * 3] = (rnd() - 0.5) * 8; dustPos[i * 3 + 1] = rnd() * 7 - 1; dustPos[i * 3 + 2] = (rnd() - 0.5) * 8; dustSeed.push(rnd() * 10); }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ map: tex.soft, color: 0xffc98a, size: 0.06, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
  scene.add(dust);

  /* coffee beans */
  function beanGeometry() {
    const g = new THREE.SphereGeometry(1, 30, 22);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const X = x * 0.7, Y = y; let Z = z * 0.52;
      if (Z > 0) Z *= 0.82;
      const c = 0.11 * Math.sin(Y * 2.4);
      const d = Math.exp(-((X - c) * (X - c)) / 0.01) * (1 - Math.abs(Y) * 0.35);
      if (z > 0) Z -= 0.26 * d * z;
      p.setXYZ(i, X, Y, Z);
    }
    g.computeVertexNormals();
    return g;
  }
  const beanMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.5, envMapIntensity: 0.4 });
  const beans = new THREE.InstancedMesh(beanGeometry(), beanMat, BEANS);
  beans.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const heroPos = new THREE.Vector3(0, 0.3, 1.12);
  type Bean = { home: THREE.Vector3; tgt: THREE.Vector3; qT: THREE.Quaternion; axis: THREE.Vector3; spin: number; ph: number; s: number; delay: number };
  const B: Bean[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < BEANS; i++) {
    beans.setColorAt(i, new THREE.Color().setHSL(0.058 + rnd() * 0.02, 0.5 + rnd() * 0.15, 0.065 + rnd() * 0.06));
    const home = new THREE.Vector3((rnd() - 0.5) * 3.8, rnd() * 4.1 - 1.2, (rnd() - 0.5) * 5.4 + 0.7);
    const y = 0.08 + ((i + rnd() * 0.5) / BEANS) * (H - 0.16);
    const th = i * golden;
    const tgt = new THREE.Vector3(Math.sin(th) * (rAt(y) + 0.06), y, Math.cos(th) * (rAt(y) + 0.06));
    const n = new THREE.Vector3(Math.sin(th), 0, Math.cos(th));
    const qT = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
    qT.premultiply(new THREE.Quaternion().setFromAxisAngle(n, rnd() * 6.283));
    const axis = new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize();
    B.push({ home, tgt, qT, axis, spin: 0.25 + rnd() * 0.6, ph: rnd() * 6.283, s: 0.085 + rnd() * 0.03, delay: rnd() * 0.35 });
  }
  if (beans.instanceColor) beans.instanceColor.needsUpdate = true;
  scene.add(beans);

  /* camera choreography: p, target xyz, azimuth, elevation, fit width, fit height */
  const K = [
    [0.0, 0, 1.45, 1.12, -0.1, 0.04, 2.5, 4.4],
    [0.13, 0, 1.4, 1.12, -0.3, 0.06, 2.4, 4.2],
    [0.28, 0, 1.3, 1.12, 0.1, 0.12, 2.15, 3.7],
    [0.43, 0, 1.3, 1.12, 0.18, 0.16, 2.15, 3.7],
    [0.5, 0, 1.6, 1.12, 0.1, 0.38, 2.4, 4.4],
    [0.585, 0.15, 1.4, 1.0, 0.46, 0.16, 4.9, 4.4],
    [0.62, 0.1, 1.38, 1.0, 0.4, 0.13, 4.7, 4.2],
    [0.665, 0, 1.12, 1.12, 0.42, 0.08, 1.55, 2.0],
    [0.755, 0, 1.1, 1.12, 0.24, 0.1, 1.55, 2.0],
    [0.795, 0.32, 1.05, 2.95, 0.42, 0.18, 2.1, 2.6],
    [0.875, 0.3, 1.05, 2.95, 0.3, 0.24, 2.1, 2.6],
    [0.945, 0, 1.16, 2.95, 0.1, 1.15, 0.95, 0.95],
    [1.0, 0, 1.16, 2.95, 0.2, 1.26, 0.86, 0.86],
  ];
  const camT = new THREE.Vector3();
  function cameraAt(p: number) {
    let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++;
    const a = K[i], b = K[i + 1];
    const t = ease(clamp((p - a[0]) / (b[0] - a[0]), 0, 1));
    const v = a.map((x, j) => lerp(x, b[j], t));
    camT.set(v[1], v[2], v[3]);
    const tv = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    const dist = Math.max(v[7] / 2 / tv, v[6] / 2 / (tv * camera.aspect));
    const az = v[4], el = v[5];
    camera.position.set(camT.x + Math.sin(az) * Math.cos(el) * dist, camT.y + Math.sin(el) * dist, camT.z + Math.cos(az) * Math.cos(el) * dist);
    camera.lookAt(camT);
  }

  const m4 = new THREE.Matrix4(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), v3 = new THREE.Vector3(), v4 = new THREE.Vector3(), sc = new THREE.Vector3();
  const qY = new THREE.Quaternion(), Y_AXIS = new THREE.Vector3(0, 1, 0);
  const reduce = opts.reduceMotion;

  /** p: story progress 0–1 (from scroll). t: seconds, for idle motion. */
  function update(p: number, t: number) {
    const form = seg(p, 0.12, 0.27), shrink = seg(p, 0.262, 0.31);
    beans.visible = p < 0.315;
    const appear = ease(seg(p, 0.245, 0.3));
    const toFront1 = ease(seg(p, 0.5, 0.555)), toTray = ease(seg(p, 0.585, 0.635)), toFront2 = ease(seg(p, 0.758, 0.792));
    cup.position.copy(heroPos).lerp(frontSpot, toFront1).lerp(cupSpot, toTray).lerp(frontSpot, toFront2);
    cup.scale.setScalar(lerp(1, cupSmall, toFront1) * lerp(0.94, 1, appear));
    const spin = ease(seg(p, 0.3, 0.43)) * Math.PI * 2;
    const sway = reduce ? 0 : Math.sin(t * 0.6) * 0.05 * (1 - toFront1);
    cup.rotation.y = lerp(-0.9, 0, ease(form)) + spin + sway;
    cupBody.visible = appear > 0.001;
    for (const m of [paperMat, sleeveMat, lidMat, holeMat]) { m.transparent = appear < 0.999; m.opacity = appear; m.depthWrite = appear > 0.5; }
    cup.updateMatrixWorld(true);

    if (beans.visible) {
      qY.setFromAxisAngle(Y_AXIS, cup.rotation.y);
      for (let i = 0; i < BEANS; i++) {
        const b = B[i];
        const fi = ease(clamp(form * 1.35 - b.delay, 0, 1));
        const hx = b.home.x - heroPos.x, hz = b.home.z - heroPos.z;
        const r0 = Math.hypot(hx, hz), a0 = Math.atan2(hx, hz);
        const tgtW = v3.copy(b.tgt).applyMatrix4(cup.matrixWorld);
        const tx = tgtW.x - cup.position.x, tz = tgtW.z - cup.position.z;
        const r1 = Math.hypot(tx, tz), a1 = Math.atan2(tx, tz);
        const swirl = (1 - fi) * 3.2;
        let da = a1 - a0; da = Math.atan2(Math.sin(da), Math.cos(da));
        const ang = a0 + da * fi + swirl * fi * (1 - fi) * 2.4;
        const rr = lerp(r0, r1, fi) + Math.sin(fi * Math.PI) * 0.35;
        const floatY = reduce ? 0 : Math.sin(t * b.spin + b.ph) * 0.12;
        const yy = lerp(b.home.y + floatY - p * 1.4, tgtW.y, fi);
        v4.set(cup.position.x + Math.sin(ang) * rr, yy, cup.position.z + Math.cos(ang) * rr);
        qa.setFromAxisAngle(b.axis, (reduce ? 0 : t * b.spin) + b.ph);
        qb.copy(b.qT).premultiply(qY);
        qa.slerp(qb, fi);
        const s = b.s * (1 - ease(shrink)) * lerp(1, 0.92, fi);
        sc.set(s, s, s);
        m4.compose(v4, qa, sc);
        beans.setMatrixAt(i, m4);
      }
      beans.instanceMatrix.needsUpdate = true;
    }

    cupShadow.visible = appear > 0.01 && toFront1 < 0.98;
    cupShadow.position.set(cup.position.x, cup.position.y + 0.002, cup.position.z);
    cupShadow.scale.setScalar(2.6 * cup.scale.x);
    shadowMat.opacity = 0.7 * appear * (1 - toFront1);

    const l = seg(p, 0.435, 0.515), le = easeOut(l);
    lid.position.set(le * 0.9, H + le * 3.4, le * 0.4);
    lid.rotation.set(-le * 1.3, le * 1.6, le * 0.35);
    lid.visible = l < 0.999 && appear > 0.001;

    const me = ease(seg(p, 0.49, 0.58));
    machine.visible = p > 0.49;
    machine.position.set(lerp(4.6, 0, me), lerp(-0.4, 0, me), lerp(-2.6, 0, me));
    machine.rotation.y = lerp(-Math.PI * 1.25, 0, me);

    const e1 = seg(p, 0.655, 0.755);
    const flowOn = e1 > 0.03 && e1 < 0.97 && toTray > 0.999 && toFront2 < 0.001;
    const milkP = seg(p, 0.79, 0.88);
    const pour = seg(milkP, 0.28, 0.82);
    const level = lerp(lerp(0.06, 0.48, ease(e1)), 0.86, ease(pour));
    const levelY = level * H;
    espDisc.visible = latteDisc.visible = e1 > 0.02;
    espDisc.position.y = levelY; espDisc.scale.setScalar(rAt(levelY) - 0.012);
    latteDisc.position.y = levelY + 0.004; latteDisc.scale.setScalar(rAt(levelY) - 0.012);
    latteMat.opacity = ease(seg(pour, 0.35, 1));
    latteDisc.rotation.z = -0.12;
    const liquidWorldY = cup.position.y + levelY * cup.scale.y;
    streams.forEach((s, i) => {
      s.visible = flowOn;
      if (!flowOn) return;
      const thin = Math.pow(Math.sin(Math.PI * e1), 0.35);
      const wob = reduce ? 0 : Math.sin(t * 14 + i) * 0.004;
      s.position.set((i ? 0.085 : -0.085) * lerp(1, 0.55, e1) + wob, spoutY, 1.12);
      s.scale.set(0.017 * thin, Math.max(0.001, spoutY - liquidWorldY), 0.017 * thin);
    });

    const pin = ease(seg(milkP, 0, 0.25)), tilt = ease(seg(milkP, 0.18, 0.42)), pout = ease(seg(milkP, 0.86, 1));
    pitcher.visible = milkP > 0 && milkP < 1;
    const tipX = frontSpot.x + lerp(2.4, 0.15, pin) + pout * 2.2, tipY = lerp(2.2, 1.6, pin) + pout * 0.7;
    pitcher.position.set(tipX, tipY, frontSpot.z);
    pitcher.rotation.set(0, 0, lerp(0, 1.05, tilt) - pout * 0.9);
    const milkOn = pour > 0.02 && pour < 0.98 && milkP < 0.86;
    milkStream.visible = milkOn;
    if (milkOn) {
      const thick = Math.pow(Math.sin(Math.PI * pour), 0.4);
      milkStream.position.set(tipX - 0.02, tipY - 0.02, frontSpot.z);
      milkStream.scale.set(0.05 * thick, Math.max(0.001, tipY - 0.02 - liquidWorldY), 0.05 * thick);
    }

    const cupTop = cup.position.y + H * cup.scale.y;
    const steamAmt = seg(p, 0.7, 0.78) * (1 - seg(p, 0.975, 1));
    const wandPuff = seg(p, 0.75, 0.77) * (1 - seg(p, 0.785, 0.8));
    steam.forEach((s, i) => {
      const u = s.userData as { o: number; x: number; sp: number };
      const life = (t * 0.22 * u.sp + u.o) % 1;
      const fromWand = i < 8;
      const amt = fromWand ? wandPuff : steamAmt;
      s.visible = amt > 0.001;
      if (!s.visible) return;
      const bx = fromWand ? 1.28 : cup.position.x, by = fromWand ? 0.95 : cupTop - 0.05, bz = fromWand ? 1.42 : cup.position.z;
      s.position.set(bx + u.x * 0.25 + Math.sin(t * 0.9 + i) * 0.08 * life, by + life * (fromWand ? 0.9 : 1.3), bz + Math.cos(t * 0.7 + i) * 0.05);
      const sz = (fromWand ? 0.25 : 0.32) + life * 0.55;
      s.scale.set(sz, sz, 1);
      (s.material as THREE.SpriteMaterial).opacity = Math.sin(Math.PI * life) * 0.16 * amt;
    });

    if (!reduce) {
      const a = dustGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < dustN; i++) { a[i * 3 + 1] += 0.0016 * Math.sin(t * 0.3 + dustSeed[i]); a[i * 3] += 0.0012 * Math.cos(t * 0.25 + dustSeed[i]); }
      dustGeo.attributes.position.needsUpdate = true;
    }
    (dust.material as THREE.PointsMaterial).opacity = 0.5 * (1 - seg(p, 0.6, 0.66));
    dust.visible = p < 0.66;

    cameraAt(p);
  }

  function resize(w: number, h: number) {
    camera.aspect = w / h;
    camera.fov = camera.aspect < 0.7 ? 30 : 26;
    camera.updateProjectionMatrix();
  }

  function render(p: number, t: number) {
    update(p, t);
    renderer.render(scene, camera);
  }

  function dispose() {
    scene.traverse(o => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose?.();
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
      mats.forEach(x => x.dispose());
    });
    Object.values(tex).forEach(t => t.dispose());
    renderer.dispose();
  }

  return { render, resize, dispose };
}

export type Story = ReturnType<typeof createStory>;
