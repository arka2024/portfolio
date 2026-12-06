"use client";

import React, { useMemo, useRef, useEffect } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { TAXI_ROAD_CURVE } from "@/lib/cameraRail";
import {
  createBuildingWindowsTexture,
  createFootpathPaverTexture,
  createGlowTexture,
  createPujaLightGateTexture,
  createRoadTexture,
} from "@/lib/textures";

/**
 * Continuous wet-asphalt ribbon road built along TAXI_ROAD_CURVE
 * with embedded steel Kolkata tram rails and painted yellow-black kerbs.
 */
export const KolkataRoadRibbon: React.FC = () => {
  const roadTexture = useMemo(() => createRoadTexture(), []);

  const roadGeometry = useMemo(() => {
    const segments = 280;
    const halfWidth = 4.9;
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    const pt = new THREE.Vector3();
    const tangent = new THREE.Vector3();
    const right = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);

    for (let i = 0; i <= segments; i++) {
      const u = i / segments;
      TAXI_ROAD_CURVE.getPointAt(u, pt);
      TAXI_ROAD_CURVE.getTangentAt(u, tangent).normalize();
      right.crossVectors(tangent, up).normalize();

      positions.push(pt.x - right.x * halfWidth, pt.y - 0.02, pt.z - right.z * halfWidth);
      positions.push(pt.x + right.x * halfWidth, pt.y - 0.02, pt.z + right.z * halfWidth);

      uvs.push(0, u);
      uvs.push(1, u);

      if (i < segments) {
        const base = i * 2;
        indices.push(base, base + 1, base + 2);
        indices.push(base + 1, base + 3, base + 2);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      roadGeometry.dispose();
    };
  }, [roadGeometry]);

  return (
    <mesh geometry={roadGeometry} receiveShadow>
      <meshStandardMaterial map={roadTexture} roughness={0.34} metalness={0.22} />
    </mesh>
  );
};

/**
 * Continuous Raised Paved Side Footpaths & Kerbs Flanking Both Sides of the Road
 * across the entire Kolkata journey (Howrah, Bridge, New Market, Eden, Maidan,
 * Victoria Memorial & Pandal Passage) with zero road z-fighting.
 */
export const KolkataSideFootpaths: React.FC = () => {
  const paverTexture = useMemo(() => createFootpathPaverTexture(), []);

  const footpathGeometry = useMemo(() => {
    const segments = 280;
    const uMax = 0.95;
    const innerOffset = 5.0;
    const outerOffset = 8.5;
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    const pt = new THREE.Vector3();
    const tangent = new THREE.Vector3();
    const right = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);

    const buildRibbon = (sign: -1 | 1) => {
      const startVertex = positions.length / 3;
      for (let i = 0; i <= segments; i++) {
        const u = (i / segments) * uMax;
        TAXI_ROAD_CURVE.getPointAt(u, pt);
        TAXI_ROAD_CURVE.getTangentAt(u, tangent).normalize();
        right.crossVectors(tangent, up).normalize();

        const edgeInnerX = pt.x + right.x * (sign * innerOffset);
        const edgeInnerZ = pt.z + right.z * (sign * innerOffset);
        const edgeOuterX = pt.x + right.x * (sign * outerOffset);
        const edgeOuterZ = pt.z + right.z * (sign * outerOffset);

        // 3 vertices per cross-section: kerb bottom, raised inner top, raised outer top
        positions.push(edgeInnerX, pt.y - 0.03, edgeInnerZ);
        positions.push(edgeInnerX, pt.y + 0.09, edgeInnerZ);
        positions.push(edgeOuterX, pt.y + 0.09, edgeOuterZ);

        uvs.push(0, u);
        uvs.push(0.05, u);
        uvs.push(1, u);

        if (i < segments) {
          const base = startVertex + i * 3;
          const next = startVertex + (i + 1) * 3;
          // Kerb riser face
          if (sign === 1) {
            indices.push(base, base + 1, next);
            indices.push(base + 1, next + 1, next);
            // Footpath top paver surface
            indices.push(base + 1, base + 2, next + 1);
            indices.push(base + 2, next + 2, next + 1);
          } else {
            indices.push(base, next, base + 1);
            indices.push(base + 1, next, next + 1);
            indices.push(base + 1, next + 1, base + 2);
            indices.push(base + 2, next + 1, next + 2);
          }
        }
      }
    };

    buildRibbon(-1);
    buildRibbon(1);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      footpathGeometry.dispose();
    };
  }, [footpathGeometry]);

  return (
    <mesh geometry={footpathGeometry} receiveShadow>
      <meshStandardMaterial map={paverTexture} roughness={0.78} metalness={0.08} />
    </mesh>
  );
};

/**
 * Authentic Kolkata Blue-and-White Heritage Trident Streetlamp.
 */
export const HeritageLamp: React.FC<{
  position: [number, number, number];
  height?: number;
}> = ({ position, height = 5.4 }) => (
  <group position={position}>
    <mesh position={[0, 0.45, 0]}>
      <cylinderGeometry args={[0.16, 0.24, 0.9, 10]} />
      <meshStandardMaterial color="#1E5288" metalness={0.65} roughness={0.35} />
    </mesh>
    <mesh position={[0, height * 0.55, 0]}>
      <cylinderGeometry args={[0.07, 0.11, height * 0.85, 8]} />
      <meshStandardMaterial color="#EDE8DC" metalness={0.4} roughness={0.4} />
    </mesh>
    <mesh position={[0, height - 0.1, 0]}>
      <boxGeometry args={[1.15, 0.08, 0.08]} />
      <meshStandardMaterial color="#1E5288" metalness={0.6} roughness={0.35} />
    </mesh>
    {[-0.52, 0, 0.52].map((gx, i) => (
      <mesh key={i} position={[gx, height + (i === 1 ? 0.34 : 0.12), 0]}>
        <sphereGeometry args={[i === 1 ? 0.22 : 0.17, 10, 10]} />
        <meshStandardMaterial
          color="#FFF3D1"
          emissive="#E9A84B"
          emissiveIntensity={2.8}
          roughness={0.2}
        />
      </mesh>
    ))}
  </group>
);

/**
 * Chandannagar-style Durga Puja Illuminated Street Gate (Toran).
 */
export const PujaToranArch: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  width?: number;
}> = ({ position, rotationY = 0, width = 12.2 }) => {
  const gateTex = useMemo(() => createPujaLightGateTexture(), []);
  const bulbs = useMemo(() => {
    const arr: { pos: [number, number, number]; col: string }[] = [];
    const palette = ["#FFE29A", "#FF5252", "#38BDF8", "#34D399"];
    const count = 17;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1) - 0.5;
      const x = t * (width - 1.0);
      const sag = Math.cos(t * Math.PI) * 0.75;
      arr.push({ pos: [x, 5.25 + sag, 0.42], col: palette[i % palette.length] });
      if (i < 5) {
        arr.push({
          pos: [-width / 2 + 0.45, 1.4 + i * 0.9, 0.4],
          col: palette[(i + 1) % palette.length],
        });
        arr.push({
          pos: [width / 2 - 0.45, 1.4 + i * 0.9, 0.4],
          col: palette[(i + 2) % palette.length],
        });
      }
    }
    return arr;
  }, [width]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {[-width / 2, width / 2].map((x, idx) => (
        <group key={idx} position={[x, 3.0, 0]}>
          <mesh>
            <boxGeometry args={[0.72, 6.0, 0.68]} />
            <meshStandardMaterial color="#6D1919" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0, 0.36]}>
            <planeGeometry args={[0.58, 5.4]} />
            <meshBasicMaterial map={gateTex} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 6.2, 0]}>
        <boxGeometry args={[width + 1.1, 1.45, 0.7]} />
        <meshStandardMaterial color="#181216" roughness={0.6} />
      </mesh>
      <mesh position={[0, 6.2, 0.37]}>
        <planeGeometry args={[width + 0.6, 1.25]} />
        <meshBasicMaterial map={gateTex} />
      </mesh>
      <mesh position={[0, 6.2, -0.37]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[width + 0.6, 1.25]} />
        <meshBasicMaterial map={gateTex} />
      </mesh>
      {bulbs.map((b, idx) => (
        <mesh key={idx} position={b.pos}>
          <sphereGeometry args={[0.11, 8, 8]} />
          <meshStandardMaterial color={b.col} emissive={b.col} emissiveIntensity={3.0} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * Overhead draped Tuni light canopy spanning a street segment.
 */
export const TuniLightCanopy: React.FC<{
  zStart: number;
  zEnd: number;
  xCenter?: number;
  span?: number;
  rows?: number;
  height?: number;
}> = ({ zStart, zEnd, xCenter = 4.2, span = 12, rows = 8, height = 6.8 }) => {
  const bulbs = useMemo(() => {
    const arr: { pos: [number, number, number]; col: string }[] = [];
    const colors = ["#FFE29A", "#E9A84B", "#FF5A4E", "#38BDF8", "#F4EBDD"];
    for (let r = 0; r < rows; r++) {
      const z = THREE.MathUtils.lerp(zStart, zEnd, r / Math.max(1, rows - 1));
      const perRow = 9;
      for (let c = 0; c < perRow; c++) {
        const t = c / (perRow - 1) - 0.5;
        const x = xCenter + t * span;
        const y = height - Math.cos(t * Math.PI) * 0.9;
        arr.push({
          pos: [x, y, z],
          col: colors[(r + c) % colors.length],
        });
      }
    }
    return arr;
  }, [zStart, zEnd, xCenter, span, rows, height]);

  return (
    <group>
      {bulbs.map((b, i) => (
        <mesh key={i} position={b.pos}>
          <sphereGeometry args={[0.095, 6, 6]} />
          <meshStandardMaterial color={b.col} emissive={b.col} emissiveIntensity={2.8} />
        </mesh>
      ))}
    </group>
  );
};

export const StylizedPerson: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  shirtColor?: string;
  role?: "male" | "female" | "kid";
}> = ({ position, rotationY = 0, shirtColor = "#F4EBDD", role = "male" }) => {
  const scale = role === "kid" ? 0.64 : 1;
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {role === "female" ? (
        <>
          {/* Bengali Saree Flared Drape & Traditional Red Border */}
          <mesh position={[0, 0.44, 0]}>
            <cylinderGeometry args={[0.16, 0.31, 0.88, 12]} />
            <meshStandardMaterial color={shirtColor} roughness={0.72} />
          </mesh>
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.295, 0.315, 0.14, 12]} />
            <meshStandardMaterial color="#B22222" roughness={0.65} />
          </mesh>
          {/* Blouse & Draped Saree Aanchal */}
          <mesh position={[0, 1.11, 0]}>
            <cylinderGeometry args={[0.15, 0.17, 0.48, 10]} />
            <meshStandardMaterial color="#A52A2A" roughness={0.68} />
          </mesh>
          <mesh position={[0.04, 1.12, 0.04]} rotation={[0.12, 0, -0.35]}>
            <boxGeometry args={[0.12, 0.56, 0.28]} />
            <meshStandardMaterial color={shirtColor} roughness={0.7} />
          </mesh>
          {/* Head, Hair Bun (Khopa) & White Jasmine Gajra */}
          <mesh position={[0, 1.54, 0]}>
            <sphereGeometry args={[0.13, 10, 10]} />
            <meshStandardMaterial color="#c4946c" roughness={0.65} />
          </mesh>
          <mesh position={[0, 1.56, -0.11]}>
            <sphereGeometry args={[0.085, 8, 8]} />
            <meshStandardMaterial color="#151518" roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.56, -0.12]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.075, 0.018, 6, 12]} />
            <meshStandardMaterial color="#FAF3E8" roughness={0.5} />
          </mesh>
        </>
      ) : (
        <>
          {/* White Dhuti / Pyjama Legs */}
          <mesh position={[-0.09, 0.42, 0]}>
            <cylinderGeometry args={[0.075, 0.065, 0.84, 8]} />
            <meshStandardMaterial color="#F3EDE2" roughness={0.78} />
          </mesh>
          <mesh position={[0.09, 0.42, 0]}>
            <cylinderGeometry args={[0.075, 0.065, 0.84, 8]} />
            <meshStandardMaterial color="#F3EDE2" roughness={0.78} />
          </mesh>
          {/* Panjabi Kurta */}
          <mesh position={[0, 1.12, 0]}>
            <cylinderGeometry args={[0.19, 0.23, 0.72, 10]} />
            <meshStandardMaterial color={shirtColor} roughness={0.72} />
          </mesh>
          {/* Festive Bengali Uttoriyo Shawl (or Kid Balloon) */}
          {role === "male" ? (
            <mesh position={[0.08, 1.18, 0.02]} rotation={[0.1, 0, 0.32]}>
              <boxGeometry args={[0.1, 0.56, 0.26]} />
              <meshStandardMaterial color="#A52A2A" roughness={0.65} />
            </mesh>
          ) : (
            <mesh position={[0.28, 2.05, 0]}>
              <sphereGeometry args={[0.18, 10, 10]} />
              <meshStandardMaterial color="#FF5A4E" emissive="#FF5A4E" emissiveIntensity={0.4} />
            </mesh>
          )}
          <mesh position={[0, 1.62, 0]}>
            <sphereGeometry args={[0.135, 10, 10]} />
            <meshStandardMaterial color="#c4946c" roughness={0.65} />
          </mesh>
          <mesh position={[0, 1.69, -0.02]}>
            <sphereGeometry args={[0.125, 8, 8, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshStandardMaterial color="#151518" roughness={0.9} />
          </mesh>
        </>
      )}
    </group>
  );
};

interface CrowdPersonSpec {
  x: number;
  y: number;
  z: number;
  col: string;
  accentCol: string;
  phase: number;
  walkDir: "z" | "x" | "cheer" | "spline";
  walkAmp: number;
  speed: number;
  baseRotY: number;
  splineBaseU?: number;
  splineLaneOffset?: number;
}

const _crowdDummy = new THREE.Object3D();
const _walkPt = new THREE.Vector3();
const _walkTan = new THREE.Vector3();
const _walkRight = new THREE.Vector3();
const _walkUp = new THREE.Vector3(0, 1, 0);

function computeWalkPose(p: CrowdPersonSpec, t: number): { px: number; py: number; pz: number; rotY: number } {
  if (p.walkDir === "spline" && p.splineBaseU !== undefined && p.splineLaneOffset !== undefined) {
    const wave = Math.sin(t * p.speed + p.phase);
    const vel = Math.cos(t * p.speed + p.phase);
    const u = THREE.MathUtils.clamp(p.splineBaseU + wave * p.walkAmp, 0.01, 0.945);
    TAXI_ROAD_CURVE.getPointAt(u, _walkPt);
    TAXI_ROAD_CURVE.getTangentAt(u, _walkTan).normalize();
    _walkRight.crossVectors(_walkTan, _walkUp).normalize();
    const px = _walkPt.x + _walkRight.x * p.splineLaneOffset;
    const py = _walkPt.y + 0.09;
    const pz = _walkPt.z + _walkRight.z * p.splineLaneOffset;
    const tangentYaw = Math.atan2(_walkTan.x, _walkTan.z);
    const rotY = vel >= 0 ? tangentYaw : tangentYaw + Math.PI;
    return { px, py, pz, rotY };
  }

  const wave = Math.sin(t * p.speed + p.phase);
  const vel = Math.cos(t * p.speed + p.phase);
  const px = p.walkDir === "x" ? p.x + wave * p.walkAmp : p.x;
  const pz = p.walkDir === "z" ? p.z + wave * p.walkAmp : p.z;
  const rotY =
    p.walkDir === "z"
      ? vel >= 0
        ? 0
        : Math.PI
      : p.walkDir === "x"
      ? vel >= 0
        ? Math.PI * 0.5
        : -Math.PI * 0.5
      : p.baseRotY + Math.sin(t * 1.3 + p.phase) * 0.25;
  return { px, py: p.y, pz, rotY };
}

/**
 * Animated Instanced Bengali Crowds Distinguished by Male, Female, and Kid Attire:
 * - Males: Panjabi kurta + crimson/gold Uttoriyo shawl + white Dhuti/Pyjama walking stride
 * - Females: Flared Saree + Lal-Paar border + diagonal Aanchal + Khopa bun with white Gajra
 * - Kids: Compact festive tunic + skipping stride + floating colorful festival balloons
 * Footpath walkers strictly follow the raised side paved walkways across all scenes.
 */
export const KolkataInstancedCrowds: React.FC<{ isMobile?: boolean }> = ({
  isMobile = false,
}) => {
  // Male instanced meshes
  const mTorsoRef = useRef<THREE.InstancedMesh>(null);
  const mSashRef = useRef<THREE.InstancedMesh>(null);
  const mLeftLegRef = useRef<THREE.InstancedMesh>(null);
  const mRightLegRef = useRef<THREE.InstancedMesh>(null);
  const mHeadRef = useRef<THREE.InstancedMesh>(null);

  // Female instanced meshes
  const fSkirtRef = useRef<THREE.InstancedMesh>(null);
  const fBorderRef = useRef<THREE.InstancedMesh>(null);
  const fBlouseRef = useRef<THREE.InstancedMesh>(null);
  const fHeadRef = useRef<THREE.InstancedMesh>(null);
  const fKhopaRef = useRef<THREE.InstancedMesh>(null);

  // Kid instanced meshes
  const kTunicRef = useRef<THREE.InstancedMesh>(null);
  const kLeftLegRef = useRef<THREE.InstancedMesh>(null);
  const kRightLegRef = useRef<THREE.InstancedMesh>(null);
  const kHeadRef = useRef<THREE.InstancedMesh>(null);
  const kBalloonRef = useRef<THREE.InstancedMesh>(null);

  const { males, females, kids } = useMemo(() => {
    const mList: CrowdPersonSpec[] = [];
    const fList: CrowdPersonSpec[] = [];
    const kList: CrowdPersonSpec[] = [];

    const maleKurtaColors = ["#F4EBDD", "#E9A84B", "#A52A2A", "#2C5282", "#C6A36A", "#2D6A4F"];
    const femaleSareeColors = ["#FAF3E8", "#B91C1C", "#D97706", "#BE185D", "#047857", "#7C3AED"];
    const kidColors = ["#38BDF8", "#FACC15", "#FB7185", "#34D399", "#F97316"];
    const balloonColors = ["#FF4D4D", "#FDB913", "#38BDF8", "#A855F7", "#34D399"];

    const pushByRole = (idx: number, spec: Omit<CrowdPersonSpec, "col" | "accentCol">) => {
      const mod = idx % 5;
      if (mod === 4) {
        kList.push({
          ...spec,
          col: kidColors[kList.length % kidColors.length],
          accentCol: balloonColors[kList.length % balloonColors.length],
        });
      } else if (mod % 2 === 1) {
        fList.push({
          ...spec,
          col: femaleSareeColors[fList.length % femaleSareeColors.length],
          accentCol: mod === 1 ? "#B22222" : "#E9A84B",
        });
      } else {
        mList.push({
          ...spec,
          col: maleKurtaColors[mList.length % maleKurtaColors.length],
          accentCol: "#A52A2A",
        });
      }
    };

    let seed = 0;

    // 1. Howrah Station Platform & Exit Plaza (walking passengers & families)
    for (let i = 0; i < 16; i++) {
      const onPlatform = i < 10;
      pushByRole(seed++, {
        x: onPlatform ? 1.5 + (i % 3) * 0.72 : -4.4 + (i % 4) * 2.5,
        y: onPlatform ? 1.1 : 0,
        z: onPlatform ? 8.5 - i * 2.0 : -20.5 - (i % 3) * 2.0,
        phase: i * 0.75,
        walkDir: onPlatform ? "z" : "x",
        walkAmp: onPlatform ? 1.8 : 1.5,
        speed: 0.7 + (i % 3) * 0.18,
        baseRotY: onPlatform ? Math.PI : 0,
      });
    }

    // 2. Continuous Paved Footpath Walkers Along ALL Road Segments:
    //    Howrah Bridge (0.07..0.23), New Market (0.27..0.46), Eden Pass (0.48..0.60),
    //    Maidan (0.62..0.72), Victoria Promenade (0.74..0.85), Pandal Passage (0.86..0.935)
    const addFootpathBand = (count: number, uStart: number, uEnd: number, ampU: number) => {
      for (let i = 0; i < count; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const baseU = THREE.MathUtils.lerp(uStart, uEnd, i / Math.max(1, count - 1));
        const laneOffset = side * (6.1 + (i % 3) * 0.72);
        pushByRole(seed++, {
          x: 0,
          y: 0.09,
          z: 0,
          phase: i * 0.61,
          walkDir: "spline",
          walkAmp: ampU,
          speed: 0.42 + (i % 4) * 0.1,
          baseRotY: 0,
          splineBaseU: baseU,
          splineLaneOffset: laneOffset,
        });
      }
    };

    addFootpathBand(isMobile ? 10 : 18, 0.06, 0.23, 0.014); // Howrah Bridge walkways
    addFootpathBand(isMobile ? 24 : 44, 0.27, 0.46, 0.016); // New Market & Central Kolkata footpaths
    addFootpathBand(isMobile ? 10 : 18, 0.49, 0.60, 0.012); // Eden Gardens avenue footpaths
    addFootpathBand(isMobile ? 8 : 14, 0.62, 0.72, 0.014);  // Maidan paved footpaths
    addFootpathBand(isMobile ? 12 : 20, 0.74, 0.85, 0.012); // Victoria Queen's Way promenade
    addFootpathBand(isMobile ? 14 : 24, 0.86, 0.932, 0.011); // Illuminated Pandal Passage footpaths

    // 3. Eden Gardens Grand Entrance Forecourt KKR Cheering Crowd
    const edenCount = isMobile ? 16 : 28;
    for (let i = 0; i < edenCount; i++) {
      const inPurpleGold = i % 3 === 0;
      const z = -263 - (i % 10) * 4.1;
      const x = -12.6 - Math.floor(i / 10) * 1.6 - (i % 2) * 0.65;
      const roleMod = i % 5;
      if (roleMod === 4) {
        kList.push({
          x,
          y: 0,
          z,
          col: inPurpleGold ? "#4C1D95" : kidColors[i % kidColors.length],
          accentCol: "#FDB913",
          phase: i * 0.65,
          walkDir: i % 2 === 0 ? "cheer" : "z",
          walkAmp: 1.4,
          speed: 1.1,
          baseRotY: Math.PI * 0.5,
        });
      } else if (roleMod % 2 === 1) {
        fList.push({
          x,
          y: 0,
          z,
          col: inPurpleGold ? "#3A225D" : femaleSareeColors[i % femaleSareeColors.length],
          accentCol: inPurpleGold ? "#FDB913" : "#B22222",
          phase: i * 0.65,
          walkDir: i % 3 === 0 ? "z" : "cheer",
          walkAmp: 1.6,
          speed: 0.9,
          baseRotY: Math.PI * 0.5,
        });
      } else {
        mList.push({
          x,
          y: 0,
          z,
          col: inPurpleGold ? "#3A225D" : maleKurtaColors[i % maleKurtaColors.length],
          accentCol: inPurpleGold ? "#FDB913" : "#A52A2A",
          phase: i * 0.65,
          walkDir: i % 2 === 0 ? "cheer" : "z",
          walkAmp: 1.8,
          speed: 0.95,
          baseRotY: Math.PI * 0.5,
        });
      }
    }

    // 4. Victoria Memorial East Marble Pool-Side Path Walkers (strictly outside water pool)
    for (let i = 0; i < 10; i++) {
      pushByRole(seed++, {
        x: 25.4 + (i % 3) * 0.85,
        y: 0.08,
        z: -378 - i * 2.1,
        phase: i * 0.65,
        walkDir: "z",
        walkAmp: 2.0,
        speed: 0.58,
        baseRotY: 0,
      });
    }

    // 5. Durga Puja Pandal Courtyard Devotees Around Alpona
    const courtyardCount = isMobile ? 14 : 24;
    for (let i = 0; i < courtyardCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const z = -464 - Math.floor(i / 2) * 1.75;
      const x = side * (6.2 + (i % 3) * 1.35);
      pushByRole(seed++, {
        x,
        y: 0,
        z,
        phase: i * 0.48,
        walkDir: i % 3 === 0 ? "z" : "cheer",
        walkAmp: 1.2,
        speed: 0.72,
        baseRotY: side === -1 ? 0.35 : -0.35,
      });
    }

    return { males: mList, females: fList, kids: kList };
  }, [isMobile]);

  useEffect(() => {
    const col = new THREE.Color();

    if (mTorsoRef.current && mSashRef.current) {
      males.forEach((p, idx) => {
        col.set(p.col);
        mTorsoRef.current!.setColorAt(idx, col);
        col.set(p.accentCol);
        mSashRef.current!.setColorAt(idx, col);
      });
      if (mTorsoRef.current.instanceColor) mTorsoRef.current.instanceColor.needsUpdate = true;
      if (mSashRef.current.instanceColor) mSashRef.current.instanceColor.needsUpdate = true;
    }

    if (fSkirtRef.current && fBorderRef.current && fBlouseRef.current) {
      females.forEach((p, idx) => {
        col.set(p.col);
        fSkirtRef.current!.setColorAt(idx, col);
        col.set(p.accentCol);
        fBorderRef.current!.setColorAt(idx, col);
        fBlouseRef.current!.setColorAt(idx, col);
      });
      if (fSkirtRef.current.instanceColor) fSkirtRef.current.instanceColor.needsUpdate = true;
      if (fBorderRef.current.instanceColor) fBorderRef.current.instanceColor.needsUpdate = true;
      if (fBlouseRef.current.instanceColor) fBlouseRef.current.instanceColor.needsUpdate = true;
    }

    if (kTunicRef.current && kBalloonRef.current) {
      kids.forEach((p, idx) => {
        col.set(p.col);
        kTunicRef.current!.setColorAt(idx, col);
        col.set(p.accentCol);
        kBalloonRef.current!.setColorAt(idx, col);
      });
      if (kTunicRef.current.instanceColor) kTunicRef.current.instanceColor.needsUpdate = true;
      if (kBalloonRef.current.instanceColor) kBalloonRef.current.instanceColor.needsUpdate = true;
    }
  }, [males, females, kids]);

  // Animate walking patrols along raised footpaths, cheering bounces, saree walk sway, and kid hops
  useFrame((state) => {
    const t = state.clock.elapsedTime;

    // Update Males
    if (
      mTorsoRef.current &&
      mSashRef.current &&
      mLeftLegRef.current &&
      mRightLegRef.current &&
      mHeadRef.current
    ) {
      for (let i = 0; i < males.length; i++) {
        const p = males[i];
        const { px, py, pz, rotY } = computeWalkPose(p, t);
        const stride = p.walkDir === "cheer" ? 0 : Math.sin(t * 5.2 + p.phase) * 0.42;
        const bounce =
          p.walkDir === "cheer"
            ? Math.abs(Math.sin(t * 4.2 + p.phase)) * 0.12
            : Math.abs(stride) * 0.05;

        _crowdDummy.rotation.set(0, rotY, 0);
        _crowdDummy.scale.set(1, 1, 1);

        _crowdDummy.position.set(px, py + 1.12 + bounce, pz);
        _crowdDummy.updateMatrix();
        mTorsoRef.current.setMatrixAt(i, _crowdDummy.matrix);

        _crowdDummy.position.set(px, py + 1.18 + bounce, pz);
        _crowdDummy.rotation.set(0.08, rotY, 0.3);
        _crowdDummy.updateMatrix();
        mSashRef.current.setMatrixAt(i, _crowdDummy.matrix);

        _crowdDummy.position.set(px, py + 1.62 + bounce, pz);
        _crowdDummy.rotation.set(0, rotY, 0);
        _crowdDummy.updateMatrix();
        mHeadRef.current.setMatrixAt(i, _crowdDummy.matrix);

        const legSin = Math.sin(rotY);
        const legCos = Math.cos(rotY);
        _crowdDummy.rotation.set(stride, rotY, 0);
        _crowdDummy.position.set(px - legCos * 0.09, py + 0.42, pz + legSin * 0.09);
        _crowdDummy.updateMatrix();
        mLeftLegRef.current.setMatrixAt(i, _crowdDummy.matrix);

        _crowdDummy.rotation.set(-stride, rotY, 0);
        _crowdDummy.position.set(px + legCos * 0.09, py + 0.42, pz - legSin * 0.09);
        _crowdDummy.updateMatrix();
        mRightLegRef.current.setMatrixAt(i, _crowdDummy.matrix);
      }
      mTorsoRef.current.instanceMatrix.needsUpdate = true;
      mSashRef.current.instanceMatrix.needsUpdate = true;
      mLeftLegRef.current.instanceMatrix.needsUpdate = true;
      mRightLegRef.current.instanceMatrix.needsUpdate = true;
      mHeadRef.current.instanceMatrix.needsUpdate = true;
    }

    // Update Females (Bengali Saree + Khopa hair bun + Lal-Paar border)
    if (
      fSkirtRef.current &&
      fBorderRef.current &&
      fBlouseRef.current &&
      fHeadRef.current &&
      fKhopaRef.current
    ) {
      for (let i = 0; i < females.length; i++) {
        const p = females[i];
        const { px, py, pz, rotY } = computeWalkPose(p, t);
        const sway = Math.sin(t * 4.4 + p.phase) * 0.05;
        const bounce =
          p.walkDir === "cheer"
            ? Math.abs(Math.sin(t * 3.8 + p.phase)) * 0.1
            : Math.abs(Math.sin(t * 4.4 + p.phase)) * 0.04;

        _crowdDummy.scale.set(1, 1, 1);

        _crowdDummy.rotation.set(0, rotY, sway);
        _crowdDummy.position.set(px, py + 0.44 + bounce * 0.4, pz);
        _crowdDummy.updateMatrix();
        fSkirtRef.current.setMatrixAt(i, _crowdDummy.matrix);

        _crowdDummy.position.set(px, py + 0.08 + bounce * 0.4, pz);
        _crowdDummy.updateMatrix();
        fBorderRef.current.setMatrixAt(i, _crowdDummy.matrix);

        _crowdDummy.position.set(px, py + 1.1 + bounce, pz);
        _crowdDummy.updateMatrix();
        fBlouseRef.current.setMatrixAt(i, _crowdDummy.matrix);

        _crowdDummy.rotation.set(0, rotY, 0);
        _crowdDummy.position.set(px, py + 1.54 + bounce, pz);
        _crowdDummy.updateMatrix();
        fHeadRef.current.setMatrixAt(i, _crowdDummy.matrix);

        const bunOffsetX = -Math.sin(rotY) * 0.12;
        const bunOffsetZ = -Math.cos(rotY) * 0.12;
        _crowdDummy.position.set(px + bunOffsetX, py + 1.56 + bounce, pz + bunOffsetZ);
        _crowdDummy.updateMatrix();
        fKhopaRef.current.setMatrixAt(i, _crowdDummy.matrix);
      }
      fSkirtRef.current.instanceMatrix.needsUpdate = true;
      fBorderRef.current.instanceMatrix.needsUpdate = true;
      fBlouseRef.current.instanceMatrix.needsUpdate = true;
      fHeadRef.current.instanceMatrix.needsUpdate = true;
      fKhopaRef.current.instanceMatrix.needsUpdate = true;
    }

    // Update Kids (Bouncy stride + floating festival balloon)
    if (
      kTunicRef.current &&
      kLeftLegRef.current &&
      kRightLegRef.current &&
      kHeadRef.current &&
      kBalloonRef.current
    ) {
      for (let i = 0; i < kids.length; i++) {
        const p = kids[i];
        const { px, py, pz, rotY } = computeWalkPose(p, t);
        const skipBounce = Math.abs(Math.sin(t * 5.8 + p.phase)) * 0.11;
        const stride = Math.sin(t * 6.8 + p.phase) * 0.48;

        _crowdDummy.scale.set(1, 1, 1);
        _crowdDummy.rotation.set(0, rotY, 0);
        _crowdDummy.position.set(px, py + 0.72 + skipBounce, pz);
        _crowdDummy.updateMatrix();
        kTunicRef.current.setMatrixAt(i, _crowdDummy.matrix);

        _crowdDummy.position.set(px, py + 1.07 + skipBounce, pz);
        _crowdDummy.updateMatrix();
        kHeadRef.current.setMatrixAt(i, _crowdDummy.matrix);

        const legCos = Math.cos(rotY);
        const legSin = Math.sin(rotY);
        _crowdDummy.rotation.set(stride, rotY, 0);
        _crowdDummy.position.set(px - legCos * 0.06, py + 0.28 + skipBounce * 0.4, pz + legSin * 0.06);
        _crowdDummy.updateMatrix();
        kLeftLegRef.current.setMatrixAt(i, _crowdDummy.matrix);

        _crowdDummy.rotation.set(-stride, rotY, 0);
        _crowdDummy.position.set(px + legCos * 0.06, py + 0.28 + skipBounce * 0.4, pz - legSin * 0.06);
        _crowdDummy.updateMatrix();
        kRightLegRef.current.setMatrixAt(i, _crowdDummy.matrix);

        _crowdDummy.rotation.set(0, 0, 0);
        _crowdDummy.position.set(
          px + legCos * 0.22 + Math.sin(t * 2.5 + p.phase) * 0.05,
          py + 1.52 + skipBounce + Math.cos(t * 3.0 + p.phase) * 0.06,
          pz - legSin * 0.22
        );
        _crowdDummy.updateMatrix();
        kBalloonRef.current.setMatrixAt(i, _crowdDummy.matrix);
      }
      kTunicRef.current.instanceMatrix.needsUpdate = true;
      kLeftLegRef.current.instanceMatrix.needsUpdate = true;
      kRightLegRef.current.instanceMatrix.needsUpdate = true;
      kHeadRef.current.instanceMatrix.needsUpdate = true;
      kBalloonRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group name="kolkata-instanced-crowds">
      {/* BENGALI MALES (Panjabi + Uttoriyo + White Dhuti) */}
      <instancedMesh ref={mTorsoRef} args={[undefined, undefined, males.length]}>
        <cylinderGeometry args={[0.19, 0.23, 0.72, 8]} />
        <meshStandardMaterial roughness={0.72} />
      </instancedMesh>
      <instancedMesh ref={mSashRef} args={[undefined, undefined, males.length]}>
        <boxGeometry args={[0.09, 0.52, 0.26]} />
        <meshStandardMaterial roughness={0.65} />
      </instancedMesh>
      <instancedMesh ref={mLeftLegRef} args={[undefined, undefined, males.length]}>
        <cylinderGeometry args={[0.075, 0.065, 0.84, 7]} />
        <meshStandardMaterial color="#F3EDE2" roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={mRightLegRef} args={[undefined, undefined, males.length]}>
        <cylinderGeometry args={[0.075, 0.065, 0.84, 7]} />
        <meshStandardMaterial color="#F3EDE2" roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={mHeadRef} args={[undefined, undefined, males.length]}>
        <sphereGeometry args={[0.135, 8, 8]} />
        <meshStandardMaterial color="#c4946c" roughness={0.65} />
      </instancedMesh>

      {/* BENGALI FEMALES (Saree Drape + Lal-Paar Border + Khopa Hair Bun) */}
      <instancedMesh ref={fSkirtRef} args={[undefined, undefined, females.length]}>
        <cylinderGeometry args={[0.16, 0.31, 0.88, 10]} />
        <meshStandardMaterial roughness={0.72} />
      </instancedMesh>
      <instancedMesh ref={fBorderRef} args={[undefined, undefined, females.length]}>
        <cylinderGeometry args={[0.295, 0.315, 0.14, 10]} />
        <meshStandardMaterial roughness={0.65} />
      </instancedMesh>
      <instancedMesh ref={fBlouseRef} args={[undefined, undefined, females.length]}>
        <cylinderGeometry args={[0.15, 0.17, 0.48, 8]} />
        <meshStandardMaterial roughness={0.7} />
      </instancedMesh>
      <instancedMesh ref={fHeadRef} args={[undefined, undefined, females.length]}>
        <sphereGeometry args={[0.13, 8, 8]} />
        <meshStandardMaterial color="#c4946c" roughness={0.65} />
      </instancedMesh>
      <instancedMesh ref={fKhopaRef} args={[undefined, undefined, females.length]}>
        <sphereGeometry args={[0.085, 7, 7]} />
        <meshStandardMaterial color="#18181c" roughness={0.9} />
      </instancedMesh>

      {/* KIDS (Festive Tunic + Skipping Legs + Floating Balloons) */}
      <instancedMesh ref={kTunicRef} args={[undefined, undefined, kids.length]}>
        <cylinderGeometry args={[0.13, 0.21, 0.5, 8]} />
        <meshStandardMaterial roughness={0.68} />
      </instancedMesh>
      <instancedMesh ref={kLeftLegRef} args={[undefined, undefined, kids.length]}>
        <cylinderGeometry args={[0.052, 0.045, 0.52, 6]} />
        <meshStandardMaterial color="#FAF3E8" roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={kRightLegRef} args={[undefined, undefined, kids.length]}>
        <cylinderGeometry args={[0.052, 0.045, 0.52, 6]} />
        <meshStandardMaterial color="#FAF3E8" roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={kHeadRef} args={[undefined, undefined, kids.length]}>
        <sphereGeometry args={[0.105, 8, 8]} />
        <meshStandardMaterial color="#c4946c" roughness={0.65} />
      </instancedMesh>
      <instancedMesh ref={kBalloonRef} args={[undefined, undefined, kids.length]}>
        <sphereGeometry args={[0.14, 8, 8]} />
        <meshStandardMaterial emissive="#FFFFFF" emissiveIntensity={0.35} roughness={0.35} />
      </instancedMesh>
    </group>
  );
};

export const KolkataTree: React.FC<{
  position: [number, number, number];
  scale?: number;
  banyan?: boolean;
}> = ({ position, scale = 1, banyan = false }) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 1.6, 0]}>
      <cylinderGeometry args={[0.2, 0.38, 3.2, 8]} />
      <meshStandardMaterial color="#3c2b1e" roughness={0.9} />
    </mesh>
    {banyan && (
      <>
        <mesh position={[-0.95, 1.5, 0.35]}>
          <cylinderGeometry args={[0.05, 0.08, 2.8, 6]} />
          <meshStandardMaterial color="#463425" roughness={0.9} />
        </mesh>
        <mesh position={[0.9, 1.5, -0.4]}>
          <cylinderGeometry args={[0.05, 0.08, 2.8, 6]} />
          <meshStandardMaterial color="#463425" roughness={0.9} />
        </mesh>
      </>
    )}
    <mesh position={[0, 3.4, 0]}>
      <dodecahedronGeometry args={[1.75, 1]} />
      <meshStandardMaterial color="#243B2D" roughness={0.85} />
    </mesh>
    <mesh position={[0.9, 2.9, 0.5]}>
      <dodecahedronGeometry args={[1.2, 1]} />
      <meshStandardMaterial color="#2d4938" roughness={0.85} />
    </mesh>
    <mesh position={[-0.85, 3.0, -0.4]}>
      <dodecahedronGeometry args={[1.25, 1]} />
      <meshStandardMaterial color="#1f3428" roughness={0.85} />
    </mesh>
  </group>
);

/**
 * Rich Multi-Row Kolkata City Background Buildings + Festive Street Lights + Stars.
 */
export const KolkataCityBackdrop: React.FC<{ isMobile?: boolean }> = ({
  isMobile = false,
}) => {
  const windowTex = useMemo(() => createBuildingWindowsTexture(), []);

  const starGeo = useMemo(() => {
    const count = isMobile ? 160 : 380;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = (i * 137.5 * Math.PI) / 180;
      const radius = 95 + (i % 70);
      pos[i * 3] = Math.cos(angle) * radius;
      pos[i * 3 + 1] = 30 + ((i * 7.1) % 55);
      pos[i * 3 + 2] = -250 + Math.sin(angle) * 290;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [isMobile]);

  useEffect(() => {
    return () => {
      starGeo.dispose();
    };
  }, [starGeo]);

  // Landmark-aware Kolkata buildings: strictly outside road, New Market, Eden Gardens, Victoria, and Pandal footprints
  const buildings = useMemo(() => {
    const arr: { pos: [number, number, number]; size: [number, number, number]; tint: string }[] = [];
    const tints = ["#2A3342", "#3A2C2A", "#26333A", "#383028"];

    for (let i = 0; i < 36; i++) {
      const z = -18 - i * 14;
      // 1. Keep Hooghly River span open
      if (z < -52 && z > -136) continue;

      // 2. Keep Maidan & Victoria Memorial lawns open (only far skyline)
      if (z < -314 && z > -426) {
        const side = i % 2 === 0 ? -1 : 1;
        const h = 18 + ((i * 7) % 24);
        arr.push({
          pos: [side * (62 + (i % 3) * 10), h / 2 - 1, z],
          size: [11, h, 11],
          tint: tints[i % tints.length],
        });
        continue;
      }

      // 3. Keep Eden Gardens stadium footprint (-244..-316 on left) completely clear
      if (z <= -244 && z >= -316) {
        const farLeftH = 18 + ((i * 5) % 20);
        arr.push({
          pos: [-78 - (i % 3) * 8, farLeftH / 2 - 0.5, z],
          size: [12, farLeftH, 12],
          tint: tints[i % tints.length],
        });
        const rightH = 12 + ((i * 3) % 14);
        arr.push({
          pos: [22 + (i % 3) * 4, rightH / 2 - 0.5, z],
          size: [9, rightH, 10.5],
          tint: tints[(i + 1) % tints.length],
        });
        continue;
      }

      // 4. Keep Durga Puja Pandal courtyard (-448..-520) completely clear
      if (z <= -448) {
        for (const side of [-1, 1]) {
          const px = side * (32 + (i % 3) * 6);
          const ph = 12 + ((i * 4) % 12);
          arr.push({
            pos: [px, ph / 2 - 0.5, z],
            size: [9, ph, 10],
            tint: tints[(i + (side > 0 ? 1 : 0)) % tints.length],
          });
        }
        continue;
      }

      // 5. Howrah & Central Kolkata / New Market avenues (safely behind facades)
      for (const side of [-1, 1]) {
        const minOffset = z > -48 ? 28 : 26;
        const rightExtra = z <= -148 && z >= -224 && side === 1 ? 8 : 0; // behind New Market arcade
        const nearX = side * (minOffset + rightExtra + (i % 3) * 4);
        const nearH = 10 + ((i * 3 + (side > 0 ? 4 : 0)) % 14);
        arr.push({
          pos: [nearX, nearH / 2 - 0.5, z],
          size: [8.5, nearH, 10.5],
          tint: tints[(i + (side > 0 ? 1 : 0)) % tints.length],
        });

        const farX = side * (46 + rightExtra + (i % 4) * 6);
        const farH = 18 + ((i * 5) % 24);
        arr.push({
          pos: [farX, farH / 2 - 0.5, z - 4],
          size: [12, farH, 12],
          tint: tints[(i + 2) % tints.length],
        });
      }
    }
    return arr;
  }, []);

  // Continuous glowing Tuni & Diya Passage Posts lining key festival corridors
  const passageLightPosts = useMemo(() => {
    const arr: { x: number; z: number; col: string }[] = [];
    const cols = ["#FFE29A", "#FF5252", "#38BDF8", "#34D399", "#E9A84B"];
    // New Market & Central Kolkata Passage
    for (let i = 0; i < 12; i++) {
      const z = -146 - i * 7.5;
      arr.push({ x: -1.8, z, col: cols[i % cols.length] });
      arr.push({ x: 10.8, z, col: cols[(i + 2) % cols.length] });
    }
    // Pandal Approach Passage (bright festive avenue before the courtyard)
    for (let i = 0; i < 11; i++) {
      const z = -414 - i * 6.0;
      arr.push({ x: -4.2, z, col: cols[i % cols.length] });
      arr.push({ x: 6.4, z, col: cols[(i + 1) % cols.length] });
    }
    return arr;
  }, []);

  return (
    <group name="kolkata-city-backdrop">
      <points geometry={starGeo}>
        <pointsMaterial color="#F4EBDD" size={0.42} transparent opacity={0.55} depthWrite={false} />
      </points>

      {/* Avenue Approach Puja Torans & Continuous Tuni Light Canopies Connecting Scenes */}
      <PujaToranArch position={[0, 0, -40]} width={12.0} />
      <PujaToranArch position={[2.2, 0, -146]} width={12.2} />
      <PujaToranArch position={[0.5, 0, -242]} width={12.2} />
      <PujaToranArch position={[2.2, 0, -422]} width={12.6} />
      <PujaToranArch position={[1.4, 0, -438]} width={12.6} />

      <TuniLightCanopy zStart={-144} zEnd={-158} xCenter={3.4} span={12} rows={5} />
      <TuniLightCanopy zStart={-224} zEnd={-252} xCenter={-1.5} span={12} rows={8} />
      <TuniLightCanopy zStart={-416} zEnd={-456} xCenter={1.6} span={12.5} rows={isMobile ? 7 : 12} />

      {/* Warm Illuminated Passage Sidewalks & Festive Catenary Tuni Pillars */}
      <mesh position={[1.2, -0.055, -438]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 56]} />
        <meshStandardMaterial color="#251C22" roughness={0.62} metalness={0.18} />
      </mesh>
      {passageLightPosts.map((lp, idx) => (
        <group key={idx} position={[lp.x, 0, lp.z]}>
          <mesh position={[0, 2.2, 0]}>
            <cylinderGeometry args={[0.06, 0.08, 4.4, 6]} />
            <meshStandardMaterial color="#8A2424" roughness={0.6} />
          </mesh>
          <mesh position={[0, 2.6, 0]}>
            <cylinderGeometry args={[0.085, 0.085, 2.6, 6]} />
            <meshStandardMaterial
              color={lp.col}
              emissive={lp.col}
              emissiveIntensity={2.0}
            />
          </mesh>
          <mesh position={[0, 4.5, 0]}>
            <sphereGeometry args={[0.2, 8, 8]} />
            <meshStandardMaterial
              color="#FFF4D1"
              emissive={lp.col}
              emissiveIntensity={3.2}
            />
          </mesh>
        </group>
      ))}

      {buildings.map((b, idx) => (
        <group key={idx} position={b.pos}>
          <mesh>
            <boxGeometry args={b.size} />
            <meshStandardMaterial
              color={b.tint}
              map={windowTex}
              emissiveMap={windowTex}
              emissive="#FFE29A"
              emissiveIntensity={0.42}
              roughness={0.8}
            />
          </mesh>
          {/* Rooftop Puja Tuni Strip */}
          <mesh position={[0, b.size[1] / 2 + 0.2, 0]}>
            <boxGeometry args={[b.size[0] * 0.72, 0.25, b.size[2] * 0.72]} />
            <meshStandardMaterial
              color="#FFE29A"
              emissive={idx % 3 === 0 ? "#E9A84B" : idx % 3 === 1 ? "#A52A2A" : "#38BDF8"}
              emissiveIntensity={1.6}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/**
 * Rich Multi-Layer Festive Sky Fireworks across Kolkata (12 staggered bursts with
 * ascending rocket trails, vibrant inner starburst cores, and drooping chrysanthemum sparks).
 */
export const KolkataSkyFireworks: React.FC<{ isMobile?: boolean }> = ({
  isMobile = false,
}) => {
  const bursts = useMemo(
    () => [
      { pos: [-26, 36, -118] as [number, number, number], col: "#FFE29A", innerCol: "#FF5A4E", offset: 0.0, scale: 1.05 },
      { pos: [28, 40, -124] as [number, number, number], col: "#38BDF8", innerCol: "#FFE29A", offset: 1.9, scale: 1.0 },
      { pos: [28, 42, -198] as [number, number, number], col: "#FF5A4E", innerCol: "#FDB913", offset: 1.1, scale: 1.1 },
      { pos: [-24, 38, -214] as [number, number, number], col: "#34D399", innerCol: "#FAF3E8", offset: 2.8, scale: 1.0 },
      { pos: [-32, 46, -296] as [number, number, number], col: "#A855F7", innerCol: "#FDB913", offset: 0.5, scale: 1.25 },
      { pos: [-56, 44, -304] as [number, number, number], col: "#FDB913", innerCol: "#FAF3E8", offset: 2.1, scale: 1.2 },
      { pos: [24, 42, -370] as [number, number, number], col: "#FFE29A", innerCol: "#FF6B6B", offset: 1.4, scale: 1.05 },
      { pos: [28, 40, -428] as [number, number, number], col: "#F472B6", innerCol: "#FFE29A", offset: 0.3, scale: 1.15 },
      { pos: [-22, 42, -455] as [number, number, number], col: "#38BDF8", innerCol: "#FDB913", offset: 1.8, scale: 1.15 },
      { pos: [18, 44, -496] as [number, number, number], col: "#FFE29A", innerCol: "#FF4D4D", offset: 0.9, scale: 1.3 },
      { pos: [-18, 42, -504] as [number, number, number], col: "#FF5A4E", innerCol: "#FFE29A", offset: 2.4, scale: 1.3 },
      { pos: [0, 48, -514] as [number, number, number], col: "#FDB913", innerCol: "#38BDF8", offset: 3.1, scale: 1.35 },
    ],
    []
  );

  const glowTex = useMemo(() => createGlowTexture(), []);
  const outerRefs = useRef<(THREE.Points | null)[]>([]);
  const innerRefs = useRef<(THREE.Points | null)[]>([]);
  const rocketRefs = useRef<(THREE.Mesh | null)[]>([]);

  const outerDirections = useMemo(() => {
    const count = isMobile ? 54 : 112;
    const dirs = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      dirs[i * 3] = Math.sin(phi) * Math.cos(theta);
      dirs[i * 3 + 1] = Math.cos(phi);
      dirs[i * 3 + 2] = Math.sin(phi) * Math.sin(theta);
    }
    return dirs;
  }, [isMobile]);

  const innerDirections = useMemo(() => {
    const count = isMobile ? 28 : 52;
    const dirs = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i + 0.4;
      dirs[i * 3] = Math.sin(phi) * Math.cos(theta);
      dirs[i * 3 + 1] = Math.cos(phi);
      dirs[i * 3 + 2] = Math.sin(phi) * Math.sin(theta);
    }
    return dirs;
  }, [isMobile]);

  const outerGeos = useMemo(() => {
    return bursts.map(() => {
      const g = new THREE.BufferGeometry();
      g.setAttribute(
        "position",
        new THREE.BufferAttribute(new Float32Array(outerDirections.length), 3)
      );
      return g;
    });
  }, [bursts, outerDirections]);

  const innerGeos = useMemo(() => {
    return bursts.map(() => {
      const g = new THREE.BufferGeometry();
      g.setAttribute(
        "position",
        new THREE.BufferAttribute(new Float32Array(innerDirections.length), 3)
      );
      return g;
    });
  }, [bursts, innerDirections]);

  useEffect(() => {
    return () => {
      outerGeos.forEach((g) => g.dispose());
      innerGeos.forEach((g) => g.dispose());
    };
  }, [outerGeos, innerGeos]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const period = 3.8;
    bursts.forEach((b, bIdx) => {
      const outerPts = outerRefs.current[bIdx];
      const innerPts = innerRefs.current[bIdx];
      const rocket = rocketRefs.current[bIdx];
      const cycle = ((t + b.offset) % period) / period; // 0..1

      // Phase 1: Rocket launch (0..0.18)
      if (rocket) {
        if (cycle < 0.18) {
          rocket.visible = true;
          const launchT = cycle / 0.18;
          rocket.position.set(b.pos[0], b.pos[1] - 24 * (1 - launchT), b.pos[2]);
        } else {
          rocket.visible = false;
        }
      }

      // Phase 2: Dual blooming starburst (0.18..1.0)
      const burstT = Math.max(0, (cycle - 0.18) / 0.82);
      const opacity =
        cycle < 0.18
          ? 0
          : burstT < 0.14
          ? burstT / 0.14
          : Math.max(0, 1 - (burstT - 0.14) / 0.86);

      if (outerPts) {
        const radius = (1.5 + Math.pow(burstT, 0.52) * 16.5) * b.scale;
        const gravityDrop = burstT * burstT * 5.2;
        const attr = outerPts.geometry.getAttribute("position") as THREE.BufferAttribute;
        const arr = attr.array as Float32Array;
        for (let i = 0; i < outerDirections.length; i += 3) {
          arr[i] = outerDirections[i] * radius;
          arr[i + 1] = outerDirections[i + 1] * radius - gravityDrop;
          arr[i + 2] = outerDirections[i + 2] * radius;
        }
        attr.needsUpdate = true;
        (outerPts.material as THREE.PointsMaterial).opacity = opacity;
      }

      if (innerPts) {
        const radius = (0.8 + Math.pow(burstT, 0.48) * 9.5) * b.scale;
        const gravityDrop = burstT * burstT * 3.0;
        const attr = innerPts.geometry.getAttribute("position") as THREE.BufferAttribute;
        const arr = attr.array as Float32Array;
        for (let i = 0; i < innerDirections.length; i += 3) {
          arr[i] = innerDirections[i] * radius;
          arr[i + 1] = innerDirections[i + 1] * radius - gravityDrop;
          arr[i + 2] = innerDirections[i + 2] * radius;
        }
        attr.needsUpdate = true;
        (innerPts.material as THREE.PointsMaterial).opacity = opacity;
      }
    });
  });

  return (
    <group name="kolkata-sky-fireworks">
      {bursts.map((b, idx) => (
        <React.Fragment key={idx}>
          <mesh
            ref={(el) => {
              rocketRefs.current[idx] = el;
            }}
            position={[b.pos[0], b.pos[1] - 20, b.pos[2]]}
          >
            <cylinderGeometry args={[0.12, 0.04, 2.8, 6]} />
            <meshBasicMaterial color="#FFE29A" transparent opacity={0.9} />
          </mesh>
          <points
            ref={(el) => {
              outerRefs.current[idx] = el;
            }}
            position={b.pos}
            geometry={outerGeos[idx]}
          >
            <pointsMaterial
              map={glowTex}
              color={b.col}
              size={1.75}
              transparent
              opacity={0.95}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </points>
          <points
            ref={(el) => {
              innerRefs.current[idx] = el;
            }}
            position={b.pos}
            geometry={innerGeos[idx]}
          >
            <pointsMaterial
              map={glowTex}
              color={b.innerCol}
              size={1.45}
              transparent
              opacity={0.95}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </points>
        </React.Fragment>
      ))}
    </group>
  );
};

/**
 * Spline-locked Kolkata Ambient Street Traffic:
 * Every vehicle strictly follows TAXI_ROAD_CURVE along the opposite/adjacent lane
 * between Howrah Bridge and Queen's Way (u = 0.08..0.88) so cars NEVER clip
 * stadiums, buildings, or the Pandal courtyard.
 */
const _trafficPt = new THREE.Vector3();
const _trafficTan = new THREE.Vector3();
const _trafficRight = new THREE.Vector3();
const _trafficUp = new THREE.Vector3(0, 1, 0);
const _trafficLook = new THREE.Vector3();

export const KolkataAmbientTraffic: React.FC = () => {
  const refs = useRef<(THREE.Group | null)[]>([]);

  const vehicles = useMemo(
    () => [
      { kind: "taxi", uMin: 0.08, uMax: 0.34, laneOffset: 2.55, speed: 0.018, dir: -1, phase: 0.1 },
      { kind: "taxi", uMin: 0.28, uMax: 0.54, laneOffset: 2.55, speed: 0.016, dir: -1, phase: 0.5 },
      { kind: "bus", uMin: 0.25, uMax: 0.52, laneOffset: -2.6, speed: 0.013, dir: 1, phase: 0.25 },
      { kind: "auto", uMin: 0.30, uMax: 0.56, laneOffset: 2.55, speed: 0.02, dir: -1, phase: 0.8 },
      { kind: "taxi", uMin: 0.55, uMax: 0.86, laneOffset: 2.55, speed: 0.017, dir: -1, phase: 0.35 },
      { kind: "taxi", uMin: 0.60, uMax: 0.88, laneOffset: -2.55, speed: 0.015, dir: 1, phase: 0.7 },
    ],
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    vehicles.forEach((v, i) => {
      const obj = refs.current[i];
      if (!obj) return;
      const span = v.uMax - v.uMin;
      const cycle = ((t * v.speed + v.phase) % 1 + 1) % 1;
      const u = v.dir === 1 ? v.uMin + cycle * span : v.uMax - cycle * span;

      TAXI_ROAD_CURVE.getPointAt(u, _trafficPt);
      TAXI_ROAD_CURVE.getTangentAt(u, _trafficTan).normalize();
      _trafficRight.crossVectors(_trafficTan, _trafficUp).normalize();

      const yOffset = v.kind === "bus" ? 0.98 : v.kind === "auto" ? 0.4 : 0.46;
      obj.position.set(
        _trafficPt.x + _trafficRight.x * v.laneOffset,
        _trafficPt.y + yOffset,
        _trafficPt.z + _trafficRight.z * v.laneOffset
      );

      // Group.lookAt aligns +Z toward target, while vehicle headlights face -Z.
      _trafficLook.copy(obj.position).addScaledVector(_trafficTan, v.dir === 1 ? -4 : 4);
      obj.lookAt(_trafficLook);
    });
  });

  return (
    <group name="ambient-traffic">
      {vehicles.map((v, i) => (
        <group
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
        >
          {v.kind === "taxi" && (
            <>
              <mesh>
                <boxGeometry args={[1.65, 0.72, 3.8]} />
                <meshStandardMaterial color="#EEAC22" roughness={0.3} metalness={0.2} />
              </mesh>
              <mesh position={[0, 0.56, 0.1]}>
                <boxGeometry args={[1.35, 0.5, 1.8]} />
                <meshStandardMaterial color="#F2B632" roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.08, -1.94]}>
                <boxGeometry args={[1.25, 0.2, 0.08]} />
                <meshStandardMaterial color="#FFF3D1" emissive="#FFE19C" emissiveIntensity={3} />
              </mesh>
              <mesh position={[0, 0.08, 1.94]}>
                <boxGeometry args={[1.25, 0.18, 0.08]} />
                <meshStandardMaterial color="#FF3322" emissive="#FF3322" emissiveIntensity={2.2} />
              </mesh>
            </>
          )}
          {v.kind === "bus" && (
            <>
              <mesh>
                <boxGeometry args={[2.2, 1.95, 6.8]} />
                <meshStandardMaterial color="#1E5288" roughness={0.42} />
              </mesh>
              <mesh position={[0, 0.55, 0]}>
                <boxGeometry args={[2.24, 0.45, 6.82]} />
                <meshStandardMaterial color="#F4EBDD" roughness={0.45} />
              </mesh>
              <mesh position={[0, -0.35, -3.44]}>
                <boxGeometry args={[1.8, 0.35, 0.08]} />
                <meshStandardMaterial color="#FFF3D1" emissive="#FFE19C" emissiveIntensity={2.5} />
              </mesh>
            </>
          )}
          {v.kind === "auto" && (
            <>
              <mesh>
                <boxGeometry args={[1.2, 0.78, 2.1]} />
                <meshStandardMaterial color="#1F6E43" roughness={0.45} />
              </mesh>
              <mesh position={[0, 0.62, 0]}>
                <boxGeometry args={[1.15, 0.48, 1.7]} />
                <meshStandardMaterial color="#E9A84B" roughness={0.5} />
              </mesh>
              <mesh position={[0, 0.02, -1.08]}>
                <boxGeometry args={[0.35, 0.22, 0.08]} />
                <meshStandardMaterial color="#FFF3D1" emissive="#FFE19C" emissiveIntensity={3} />
              </mesh>
            </>
          )}
        </group>
      ))}
    </group>
  );
};
