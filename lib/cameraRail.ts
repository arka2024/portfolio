import * as THREE from "three";

export const TAXI_WAYPOINTS: THREE.Vector3[] = [
  new THREE.Vector3(0, 0, -24),      // Howrah Station taxi stand
  new THREE.Vector3(0, 1.4, -52),    // Climbing Howrah Bridge ramp
  new THREE.Vector3(0, 5.4, -95),    // Mid-span Howrah Bridge
  new THREE.Vector3(1.5, 1.8, -138), // Descending into Central Kolkata
  new THREE.Vector3(4.0, 0.08, -162), // Smoothing landing into New Market
  new THREE.Vector3(5.5, 0, -184),   // New Market festive boulevard
  new THREE.Vector3(3.5, 0, -225),   // Exiting New Market
  new THREE.Vector3(-6.5, 0, -272),  // Eden Gardens stadium approach
  new THREE.Vector3(-2.0, 0, -325),  // Entering Kolkata Maidan
  new THREE.Vector3(0.0, 0, -386),   // Queen's Way beside Victoria Memorial
  new THREE.Vector3(2.8, 0, -430),   // Approaching Durga Puja Avenue
  new THREE.Vector3(0.0, 0, -472),   // Continuing smoothly to Pandal Alpona Courtyard
];

export const TAXI_ROAD_CURVE = new THREE.CatmullRomCurve3(
  TAXI_WAYPOINTS,
  false,
  "catmullrom",
  0.45
);

/**
 * Evaluates TAXI_ROAD_CURVE while preventing Catmull-Rom undershoots
 * from dipping below y = 0 so road & footpaths never sink under plaza floors.
 */
export function getRoadPointAt(u: number, out: THREE.Vector3): THREE.Vector3 {
  TAXI_ROAD_CURVE.getPointAt(THREE.MathUtils.clamp(u, 0, 1), out);
  if (out.y < 0) out.y = 0;
  return out;
}

export function getTaxiSplineU(scrollProgress: number): number {
  const p = THREE.MathUtils.clamp(scrollProgress, 0, 1);
  if (p <= 0.11) return 0;
  if (p >= 0.93) return 0.94; // Stop gracefully right before the Alpona courtyard

  const t = (p - 0.11) / (0.93 - 0.11);
  const milestoneSlow = 0.012 * Math.sin(t * Math.PI * 10);
  return THREE.MathUtils.clamp((t - milestoneSlow * (1 - t) * t * 4) * 0.94, 0, 0.94);
}

export function getTrainProgressZ(scrollProgress: number): number {
  const p = THREE.MathUtils.clamp(scrollProgress / 0.08, 0, 1);
  const eased = 1 - Math.pow(1 - p, 3);
  return THREE.MathUtils.lerp(24, 0, eased);
}

interface CameraKeyframe {
  p: number;
  pos: THREE.Vector3;
  look: THREE.Vector3;
  fov: number;
}

/**
 * Hand-choreographed camera rail.
 * Keeps the Yellow Ambassador Taxi clearly framed during drives and composes
 * landmark stops on the right/center so compact left-docked cards never block the monument.
 */
const STATIC_CAMERA_KEYFRAMES: CameraKeyframe[] = [
  // 01: Inside arriving train looking out onto Howrah platform
  {
    p: 0.0,
    pos: new THREE.Vector3(6.6, 2.25, 22),
    look: new THREE.Vector3(0.5, 2.0, -4),
    fov: 48,
  },
  // Train decelerating alongside red-brick station archways & clock tower
  {
    p: 0.055,
    pos: new THREE.Vector3(6.4, 2.2, 4.5),
    look: new THREE.Vector3(0.2, 2.6, -14),
    fov: 46,
  },
  // Stepping out through Howrah portico toward the waiting Ambassador Taxi
  {
    p: 0.105,
    pos: new THREE.Vector3(3.0, 2.3, -12),
    look: new THREE.Vector3(0, 1.3, -24),
    fov: 46,
  },
  // 02: Hero exterior reveal of the Yellow Ambassador Taxi climbing Howrah Bridge
  {
    p: 0.145,
    pos: new THREE.Vector3(-4.4, 2.0, -34),
    look: new THREE.Vector3(0.4, 2.4, -56),
    fov: 48,
  },
  // Panoramic full-span Howrah Bridge stop: showcases the ENTIRE bridge & lighting over Hooghly River
  {
    p: 0.20,
    pos: new THREE.Vector3(-52.0, 17.5, -86),
    look: new THREE.Vector3(0.0, 8.2, -94),
    fov: 54,
  },
  // Returning smoothly behind taxi as it descends into Central Kolkata
  {
    p: 0.245,
    pos: new THREE.Vector3(-3.8, 5.2, -112),
    look: new THREE.Vector3(0.8, 3.2, -138),
    fov: 48,
  },
  // Descending bridge ramp into Central Kolkata
  {
    p: 0.275,
    pos: new THREE.Vector3(-1.2, 3.8, -134),
    look: new THREE.Vector3(3.8, 1.6, -170),
    fov: 48,
  },
  // 03: Entering New Market under glowing Chandannagar Toran gates (unobstructed road ahead)
  {
    p: 0.32,
    pos: new THREE.Vector3(2.4, 3.0, -162),
    look: new THREE.Vector3(5.0, 2.4, -198),
    fov: 50,
  },
  // New Market stop: frames continuous tram-tracked boulevard, stalls & clocktower clearly
  {
    p: 0.37,
    pos: new THREE.Vector3(1.6, 3.4, -178),
    look: new THREE.Vector3(4.8, 2.6, -214),
    fov: 52,
  },
  // Curving past Central Kolkata toward Eden Gardens KKR Grand Entrance
  {
    p: 0.43,
    pos: new THREE.Vector3(-2.5, 3.2, -238),
    look: new THREE.Vector3(-12.5, 3.4, -274),
    fov: 48,
  },
  // Showcasing Grand KKR Entrance, fluttering KKR flags, purple/gold lighting & cheering crowd outside stadium
  {
    p: 0.475,
    pos: new THREE.Vector3(-2.4, 4.4, -264),
    look: new THREE.Vector3(-17.5, 4.2, -284),
    fov: 52,
  },
  // 04: Eden Gardens stadium crane reveal (frames live cricket match, DADA gallery placards & floodlights)
  {
    p: 0.505,
    pos: new THREE.Vector3(-14.5, 15.2, -262),
    look: new THREE.Vector3(-39, 2.4, -284),
    fov: 52,
  },
  {
    p: 0.545,
    pos: new THREE.Vector3(-15.5, 14.8, -288),
    look: new THREE.Vector3(-39, 2.4, -284),
    fov: 50,
  },
  // 05: Descending into serene Kolkata Maidan
  {
    p: 0.59,
    pos: new THREE.Vector3(-6.0, 2.6, -314),
    look: new THREE.Vector3(-1.2, 2.2, -352),
    fov: 48,
  },
  // Maidan stop: frames taxi, banyans, and distant Victoria dome above lower project bar
  {
    p: 0.65,
    pos: new THREE.Vector3(-4.5, 2.8, -342),
    look: new THREE.Vector3(2.0, 3.6, -396),
    fov: 48,
  },
  // 06: Approaching Queen's Way & Victoria Memorial reflecting pool
  {
    p: 0.74,
    pos: new THREE.Vector3(3.5, 3.2, -372),
    look: new THREE.Vector3(9.5, 5.8, -408),
    fov: 48,
  },
  // Victoria Memorial stop: camera sits slightly left so marble palace & pool gleam on center-right
  {
    p: 0.80,
    pos: new THREE.Vector3(-10.5, 7.2, -384),
    look: new THREE.Vector3(7.5, 5.6, -412),
    fov: 48,
  },
  // Returning past taxi toward Durga Puja Avenue
  {
    p: 0.87,
    pos: new THREE.Vector3(5.6, 2.6, -424),
    look: new THREE.Vector3(1.0, 2.4, -456),
    fov: 48,
  },
  // 07: Grand Finale — Approaching the Pandal Courtyard & Alpona
  {
    p: 0.92,
    pos: new THREE.Vector3(1.5, 3.8, -450),
    look: new THREE.Vector3(0, 3.2, -486),
    fov: 50,
  },
  // Pandal stop: slightly elevated left-3/4 angle showcasing Durga Maa sanctum, rituals & bright Alpona in front!
  {
    p: 1.0,
    pos: new THREE.Vector3(-4.6, 5.8, -456),
    look: new THREE.Vector3(1.4, 3.2, -486),
    fov: 50,
  },
];

const _tmpPosA = new THREE.Vector3();
const _tmpPosB = new THREE.Vector3();
const _tmpLookA = new THREE.Vector3();
const _tmpLookB = new THREE.Vector3();

function smoothstep01(t: number): number {
  const c = THREE.MathUtils.clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

export function evaluateCameraRail(
  scrollProgress: number,
  taxiPosition: THREE.Vector3,
  outPos: THREE.Vector3,
  outLook: THREE.Vector3
): number {
  const p = THREE.MathUtils.clamp(scrollProgress, 0, 1);
  let idx = 0;
  for (let i = 0; i < STATIC_CAMERA_KEYFRAMES.length - 1; i++) {
    if (p >= STATIC_CAMERA_KEYFRAMES[i].p) {
      idx = i;
    }
  }

  const a = STATIC_CAMERA_KEYFRAMES[idx];
  const b = STATIC_CAMERA_KEYFRAMES[Math.min(idx + 1, STATIC_CAMERA_KEYFRAMES.length - 1)];
  const span = Math.max(0.0001, b.p - a.p);
  const localT = smoothstep01((p - a.p) / span);

  _tmpPosA.copy(a.pos);
  _tmpPosB.copy(b.pos);
  _tmpLookA.copy(a.look);
  _tmpLookB.copy(b.look);

  outPos.lerpVectors(_tmpPosA, _tmpPosB, localT);
  outLook.lerpVectors(_tmpLookA, _tmpLookB, localT);

  // Keep the Ambassador taxi smoothly centered/anchored during road drives (except panoramic Howrah Bridge stop at 0.175..0.23)
  if (p > 0.13 && p < 0.72 && (p < 0.175 || p > 0.23)) {
    const taxiAnchorWeight =
      p < 0.25 ? 0.35 : p < 0.42 ? 0.36 : p < 0.56 ? 0.16 : 0.35;
    outLook.lerp(
      _tmpLookA.set(taxiPosition.x, taxiPosition.y + 1.2, taxiPosition.z - 6),
      taxiAnchorWeight
    );
  }

  return THREE.MathUtils.lerp(a.fov, b.fov, localT);
}

export interface AtmosphereTargets {
  skyColor: THREE.Color;
  fogColor: THREE.Color;
  fogNear: number;
  fogFar: number;
  ambientIntensity: number;
  sunIntensity: number;
  sunColor: THREE.Color;
}

const ATMOSPHERE_STOPS: {
  p: number;
  sky: string;
  fog: string;
  near: number;
  far: number;
  ambient: number;
  sun: number;
  sunCol: string;
}[] = [
  { p: 0.0, sky: "#101824", fog: "#16202F", near: 26, far: 145, ambient: 0.55, sun: 1.0, sunCol: "#E9A84B" },
  { p: 0.18, sky: "#0F1A2B", fog: "#142236", near: 36, far: 175, ambient: 0.62, sun: 1.2, sunCol: "#C6A36A" },
  { p: 0.34, sky: "#17131E", fog: "#1F1724", near: 28, far: 150, ambient: 0.58, sun: 1.1, sunCol: "#E9A84B" },
  { p: 0.49, sky: "#0D1725", fog: "#122033", near: 34, far: 175, ambient: 0.56, sun: 1.25, sunCol: "#F4EBDD" },
  { p: 0.64, sky: "#1B2635", fog: "#243140", near: 40, far: 190, ambient: 0.72, sun: 1.4, sunCol: "#E9A84B" },
  { p: 0.79, sky: "#121C2E", fog: "#19253A", near: 38, far: 185, ambient: 0.66, sun: 1.35, sunCol: "#F4EBDD" },
  { p: 0.95, sky: "#171016", fog: "#22151B", near: 28, far: 145, ambient: 0.6, sun: 1.15, sunCol: "#E9A84B" },
];

const _colA = new THREE.Color();
const _colB = new THREE.Color();

export function evaluateAtmosphere(p: number, out: AtmosphereTargets) {
  const clamped = THREE.MathUtils.clamp(p, 0, 1);
  let idx = 0;
  for (let i = 0; i < ATMOSPHERE_STOPS.length - 1; i++) {
    if (clamped >= ATMOSPHERE_STOPS[i].p) idx = i;
  }
  const a = ATMOSPHERE_STOPS[idx];
  const b = ATMOSPHERE_STOPS[Math.min(idx + 1, ATMOSPHERE_STOPS.length - 1)];
  const t = smoothstep01((clamped - a.p) / Math.max(0.0001, b.p - a.p));

  _colA.set(a.sky);
  _colB.set(b.sky);
  out.skyColor.copy(_colA).lerp(_colB, t);

  _colA.set(a.fog);
  _colB.set(b.fog);
  out.fogColor.copy(_colA).lerp(_colB, t);

  out.fogNear = THREE.MathUtils.lerp(a.near, b.near, t);
  out.fogFar = THREE.MathUtils.lerp(a.far, b.far, t);
  out.ambientIntensity = THREE.MathUtils.lerp(a.ambient, b.ambient, t);
  out.sunIntensity = THREE.MathUtils.lerp(a.sun, b.sun, t);

  _colA.set(a.sunCol);
  _colB.set(b.sunCol);
  out.sunColor.copy(_colA).lerp(_colB, t);
}
