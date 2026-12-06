"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { getTrainProgressZ } from "@/lib/cameraRail";
import { journeyStore } from "@/lib/journeyStore";
import {
  createBrickFacadeTexture,
  createPujaLightGateTexture,
  createStationBoardTexture,
} from "@/lib/textures";
import { HeritageLamp, StylizedPerson } from "./SharedProps";

/**
 * SCENE 01 — HOWRAH RAILWAY STATION (Peak Architectural Detail)
 * Iconic red-brick Indo-Saracenic terminus with textured arched windows,
 * central clock tower + corner domed chhatris, multi-bay vaulted steel-and-glass
 * train shed arches, OHE catenary masts, yellow/black Howrah Junction boards,
 * animated arriving Indian Railways express train, and waiting Ambassador taxis.
 */
export const Scene01HowrahStation: React.FC<{ isMobile?: boolean }> = ({
  isMobile = false,
}) => {
  const trainGroupRef = useRef<THREE.Group>(null);
  const stationBoardTex = useMemo(() => createStationBoardTexture(), []);
  const brickFacadeTex = useMemo(() => createBrickFacadeTexture(), []);
  const pujaGateTex = useMemo(() => createPujaLightGateTexture(), []);

  useFrame((state) => {
    if (!trainGroupRef.current) return;
    const p = journeyStore.progress;
    const zPos = getTrainProgressZ(p);
    trainGroupRef.current.position.z = zPos;

    const motionFactor = p < 0.08 ? 1 - p / 0.08 : 0;
    trainGroupRef.current.position.y =
      Math.sin(state.clock.elapsedTime * 8) * 0.014 * motionFactor;
  });

  const shedArches = [10, 2, -6, -14];
  const turretZ = [-18, 10];

  return (
    <group name="scene-01-howrah-station">
      {/* Station Concourse & Approach Plaza */}
      <mesh position={[0, -0.05, -6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[72, 74]} />
        <meshStandardMaterial color="#1F2530" roughness={0.55} metalness={0.2} />
      </mesh>

      {/* Raised Concrete Platform with Tactile Tile Trim */}
      <mesh position={[1.2, 0.55, 2]} receiveShadow>
        <boxGeometry args={[6.4, 1.1, 42]} />
        <meshStandardMaterial color="#2C3038" roughness={0.82} />
      </mesh>
      <mesh position={[4.25, 1.11, 2]}>
        <boxGeometry args={[0.3, 0.025, 42]} />
        <meshStandardMaterial color="#E9A84B" roughness={0.45} />
      </mesh>

      {/* Ballast Track Bed, Sleepers & Steel Rails */}
      <mesh position={[6.8, 0.04, 8]}>
        <boxGeometry args={[3.8, 0.08, 68]} />
        <meshStandardMaterial color="#181414" roughness={0.95} />
      </mesh>
      {[5.85, 7.75].map((rx, idx) => (
        <mesh key={idx} position={[rx, 0.14, 8]}>
          <boxGeometry args={[0.1, 0.14, 68]} />
          <meshStandardMaterial color="#7B8490" metalness={0.88} roughness={0.28} />
        </mesh>
      ))}
      {/* Overhead OHE Catenary Masts */}
      {[-12, 0, 12].map((mz, idx) => (
        <group key={idx} position={[9.2, 0, mz]}>
          <mesh position={[0, 3.2, 0]}>
            <boxGeometry args={[0.18, 6.4, 0.18]} />
            <meshStandardMaterial color="#4D5763" metalness={0.8} roughness={0.35} />
          </mesh>
          <mesh position={[-1.4, 5.8, 0]}>
            <boxGeometry args={[3.0, 0.1, 0.1]} />
            <meshStandardMaterial color="#4D5763" metalness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Iconic Red-Brick Indo-Saracenic Howrah Terminus Building */}
      <group position={[-7.2, 0, -4]}>
        {/* Main Brick Block + Separate Textured Platform-Facing Arched Plane */}
        <mesh position={[0, 5.2, 0]} castShadow={!isMobile}>
          <boxGeometry args={[6.4, 10.4, 36]} />
          <meshStandardMaterial color="#7D2C24" roughness={0.78} />
        </mesh>
        {[-12, 0, 12].map((fz, i) => (
          <mesh key={i} position={[3.24, 5.2, fz]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[12, 9.8]} />
            <meshStandardMaterial map={brickFacadeTex} roughness={0.72} />
          </mesh>
        ))}

        {/* Terraced Parapet & Sandstone Crown */}
        <mesh position={[3.26, 10.5, 0]}>
          <boxGeometry args={[0.35, 0.65, 36.4]} />
          <meshStandardMaterial color="#D9C8B0" roughness={0.55} />
        </mesh>

        {/* Grand Central Clock Tower */}
        <group position={[0.4, 13.0, -10]}>
          <mesh>
            <boxGeometry args={[5.0, 6.2, 5.0]} />
            <meshStandardMaterial map={brickFacadeTex} roughness={0.75} />
          </mesh>
          <mesh position={[0, 3.6, 0]}>
            <boxGeometry args={[5.4, 0.45, 5.4]} />
            <meshStandardMaterial color="#D9C8B0" roughness={0.5} />
          </mesh>
          <mesh position={[0, 5.3, 0]}>
            <coneGeometry args={[3.4, 3.0, 4]} />
            <meshStandardMaterial color="#252B36" roughness={0.45} metalness={0.35} />
          </mesh>
          {/* Glowing Golden Finial */}
          <mesh position={[0, 7.1, 0]}>
            <sphereGeometry args={[0.25, 10, 10]} />
            <meshStandardMaterial color="#E9A84B" emissive="#E9A84B" emissiveIntensity={1.6} />
          </mesh>
          {/* Clock Dials on 2 Visible Sides */}
          <mesh position={[2.55, 0.7, 0]} rotation={[0, Math.PI / 2, 0]}>
            <circleGeometry args={[1.05, 24]} />
            <meshStandardMaterial
              color="#FFF4D1"
              emissive="#E9A84B"
              emissiveIntensity={1.8}
            />
          </mesh>
          <mesh position={[0, 0.7, 2.55]}>
            <circleGeometry args={[1.05, 24]} />
            <meshStandardMaterial
              color="#FFF4D1"
              emissive="#E9A84B"
              emissiveIntensity={1.8}
            />
          </mesh>
        </group>

        {/* Flanking Corner Domed Chhatri Turrets */}
        {turretZ.map((tz, idx) => (
          <group key={idx} position={[2.4, 11.4, tz]}>
            <mesh>
              <cylinderGeometry args={[1.2, 1.35, 2.6, 8]} />
              <meshStandardMaterial color="#7A2A22" roughness={0.75} />
            </mesh>
            <mesh position={[0, 1.5, 0]}>
              <sphereGeometry args={[1.25, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
              <meshStandardMaterial color="#D9C8B0" roughness={0.5} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Multi-Bay Arched Steel & Glass Howrah Train Shed Canopy */}
      {shedArches.map((az, idx) => (
        <group key={idx} position={[4.2, 0, az]}>
          {/* Cast-Iron Fluted Pillars */}
          <mesh position={[-3.0, 3.6, 0]}>
            <cylinderGeometry args={[0.14, 0.18, 5.4, 8]} />
            <meshStandardMaterial color="#3c444f" metalness={0.75} roughness={0.35} />
          </mesh>
          <mesh position={[4.5, 3.6, 0]}>
            <cylinderGeometry args={[0.14, 0.18, 5.4, 8]} />
            <meshStandardMaterial color="#3c444f" metalness={0.75} roughness={0.35} />
          </mesh>
          {/* Curved Arched Barrel-Vault Canopy (theta PI/2 -> 3PI/2 curves UPWARD) */}
          <mesh position={[0.75, 5.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[4.4, 4.4, 7.8, 18, 1, true, Math.PI / 2, Math.PI]} />
            <meshStandardMaterial
              color="#2A3542"
              roughness={0.55}
              metalness={0.35}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Warm Hanging Canopy Strip Lamp */}
          <mesh position={[0.6, 7.8, 0]}>
            <boxGeometry args={[0.35, 0.1, 4.8]} />
            <meshStandardMaterial
              color="#FFE5B4"
              emissive="#E9A84B"
              emissiveIntensity={2.0}
            />
          </mesh>
        </group>
      ))}

      {/* Iconic Yellow & Black HOWRAH JUNCTION Signboards */}
      {[1.5, -10.5].map((sz, idx) => (
        <group key={idx} position={[1.3, 3.45, sz]} rotation={[0, Math.PI / 2, 0]}>
          <mesh>
            <boxGeometry args={[5.4, 1.8, 0.16]} />
            <meshStandardMaterial color="#101820" />
          </mesh>
          <mesh position={[0, 0, 0.1]}>
            <planeGeometry args={[5.2, 1.65]} />
            <meshBasicMaterial map={stationBoardTex} />
          </mesh>
        </group>
      ))}

      {/* Grand Station Exit Portico with Durga Puja Welcome Illumination */}
      <group position={[0, 0, -18]}>
        {[-5.6, 5.6].map((px, idx) => (
          <mesh key={idx} position={[px, 3.8, 0]}>
            <boxGeometry args={[1.6, 7.6, 2.4]} />
            <meshStandardMaterial map={brickFacadeTex} roughness={0.75} />
          </mesh>
        ))}
        <mesh position={[0, 7.9, 0]}>
          <boxGeometry args={[13.2, 2.2, 2.4]} />
          <meshStandardMaterial color="#7A2A22" roughness={0.75} />
        </mesh>
        {/* Festive Chandannagar "SHUBHO SHARADIYA" Arch Light Panel */}
        <mesh position={[0, 7.9, -1.24]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[9.6, 1.55]} />
          <meshBasicMaterial map={pujaGateTex} />
        </mesh>
      </group>

      {/* Station Platform Trident Lamps & Warm Lighting */}
      <HeritageLamp position={[3.0, 1.1, 9]} height={3.5} />
      <HeritageLamp position={[3.0, 1.1, -2]} height={3.5} />
      <HeritageLamp position={[3.0, 1.1, -12]} height={3.5} />
      <HeritageLamp position={[-5.4, 0, -21]} height={4.8} />
      <HeritageLamp position={[5.4, 0, -21]} height={4.8} />

      {!isMobile && (
        <>
          <pointLight position={[2.2, 4.4, -4]} color="#E9A84B" intensity={10} distance={28} />
          <pointLight position={[0, 5.5, -22]} color="#FFE29A" intensity={10} distance={24} />
        </>
      )}

      {/* Waiting Passengers & Red-Tunic Howrah Porters */}
      <StylizedPerson position={[2.2, 1.1, 6.2]} rotationY={1.3} shirtColor="#FAF3E8" role="female" />
      <StylizedPerson position={[2.6, 1.1, 5.2]} rotationY={1.6} shirtColor="#B82929" role="male" />
      <StylizedPerson position={[1.9, 1.1, -3.5]} rotationY={1.2} shirtColor="#38BDF8" role="kid" />
      <StylizedPerson position={[2.4, 1.1, -7.8]} rotationY={1.8} shirtColor="#B82929" role="male" />
      <StylizedPerson position={[-2.8, 0, -21.2]} rotationY={0.4} shirtColor="#E9A84B" role="female" />

      {/* Parked Second Yellow Taxi at Prepaid Stand */}
      <group position={[3.4, 0, -29]} rotation={[0, 0.15, 0]}>
        <mesh position={[0, 0.65, 0]}>
          <boxGeometry args={[1.65, 0.72, 3.9]} />
          <meshStandardMaterial color="#E5A224" roughness={0.32} metalness={0.2} />
        </mesh>
        <mesh position={[0, 1.2, 0.1]}>
          <boxGeometry args={[1.38, 0.52, 1.9]} />
          <meshStandardMaterial color="#EAB030" roughness={0.32} />
        </mesh>
      </group>

      {/* ARRIVING INDIAN RAILWAYS EXPRESS TRAIN COACH */}
      <group ref={trainGroupRef} position={[6.8, 0.15, 24]}>
        <mesh position={[0, 1.05, 0]}>
          <boxGeometry args={[2.9, 0.18, 22]} />
          <meshStandardMaterial color="#20252d" roughness={0.8} />
        </mesh>
        <mesh position={[0, 3.65, 0]}>
          <boxGeometry args={[3.0, 0.22, 22]} />
          <meshStandardMaterial color="#233754" roughness={0.5} metalness={0.3} />
        </mesh>
        <mesh position={[1.42, 2.35, 0]}>
          <boxGeometry args={[0.12, 2.45, 22]} />
          <meshStandardMaterial color="#1f3a5c" roughness={0.55} />
        </mesh>
        <mesh position={[0, 2.35, -10.95]}>
          <boxGeometry args={[2.9, 2.45, 0.14]} />
          <meshStandardMaterial color="#1c2f47" roughness={0.6} />
        </mesh>
        <mesh position={[0, 2.35, 10.95]}>
          <boxGeometry args={[2.9, 2.45, 0.14]} />
          <meshStandardMaterial color="#1c2f47" roughness={0.6} />
        </mesh>

        {/* Coach Left Side with Open Window Bays */}
        <mesh position={[-1.42, 1.48, 0]}>
          <boxGeometry args={[0.12, 0.85, 22]} />
          <meshStandardMaterial color="#1c3b64" roughness={0.45} metalness={0.25} />
        </mesh>
        <mesh position={[-1.48, 1.9, 0]}>
          <boxGeometry args={[0.04, 0.14, 22]} />
          <meshStandardMaterial color="#E9A84B" roughness={0.4} />
        </mesh>
        <mesh position={[-1.42, 3.25, 0]}>
          <boxGeometry args={[0.12, 0.65, 22]} />
          <meshStandardMaterial color="#1c3b64" roughness={0.45} metalness={0.25} />
        </mesh>
        {[-9, -5, -1, 3, 7].map((pz, idx) => (
          <mesh key={idx} position={[-1.42, 2.4, pz]}>
            <boxGeometry args={[0.14, 1.1, 0.45]} />
            <meshStandardMaterial color="#1c3b64" roughness={0.45} />
          </mesh>
        ))}

        {/* Interior Seats & Warm Cabin Ceiling Lamps */}
        {[-6, -2, 2, 6].map((sz, idx) => (
          <group key={idx} position={[0.45, 1.5, sz]}>
            <mesh>
              <boxGeometry args={[1.1, 0.18, 0.9]} />
              <meshStandardMaterial color="#3c4c63" roughness={0.8} />
            </mesh>
            <mesh position={[0, 1.98, 0]}>
              <boxGeometry args={[0.35, 0.06, 0.6]} />
              <meshStandardMaterial
                color="#FFE8B5"
                emissive="#E9A84B"
                emissiveIntensity={1.6}
              />
            </mesh>
          </group>
        ))}

        {/* Locomotive Nose / Headlight Ahead (-Z) */}
        <mesh position={[0, 2.1, -13.5]}>
          <boxGeometry args={[2.8, 2.4, 5.0]} />
          <meshStandardMaterial color="#8B1E1E" roughness={0.4} metalness={0.3} />
        </mesh>
        <mesh position={[0, 2.6, -16.05]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.28, 0.28, 0.1, 16]} />
          <meshStandardMaterial
            color="#FFF4D1"
            emissive="#FFE08C"
            emissiveIntensity={3.0}
          />
        </mesh>
      </group>
    </group>
  );
};
