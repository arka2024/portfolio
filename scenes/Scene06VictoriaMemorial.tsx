"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { createMarbleFacadeTexture, createReflectingWaterTexture } from "@/lib/textures";
import { HeritageLamp, KolkataTree, StylizedPerson } from "./SharedProps";

/**
 * SCENE 06 — VICTORIA MEMORIAL: THE MILESTONES (True Architectural Accuracy)
 * Symmetrical Makrana marble Indo-Saracenic monument:
 *  - Stepped marble terrace plinth & ceremonial grand staircases
 *  - Queen Victoria bronze-and-marble forecourt statue
 *  - Colonnaded side loggias (rows of classical fluted marble columns)
 *  - Four open-arched pillared corner octagonal Chhatri cupolas
 *  - Four mid-wing domed turrets + 8 drum-base pinnacles
 *  - Tall octagonal drum + 16-ribbed central Makrana dome + lantern cupola
 *  - Rotating golden Angel of Victory (Bijoyini) with outstretched wings
 *  - Luminous animated reflecting water pool with fountains & raised marble walkways
 */
export const Scene06VictoriaMemorial: React.FC<{ isMobile?: boolean }> = ({
  isMobile = false,
}) => {
  const angelGroupRef = useRef<THREE.Group>(null);
  const rippleRefs = useRef<(THREE.Mesh | null)[]>([]);
  const jetRefs = useRef<(THREE.Group | null)[]>([]);

  const marbleTex = useMemo(() => createMarbleFacadeTexture(), []);
  const waterTex = useMemo(() => createReflectingWaterTexture(), []);

  const vx = 17.0;
  const vz = -414;

  // Four iconic open-pillared corner Chhatris
  const chhatriOffsets: [number, number][] = [
    [-11.0, -6.2],
    [11.0, -6.2],
    [-11.0, 6.2],
    [11.0, 6.2],
  ];

  // Four mid-wing domed turrets
  const wingTurretOffsets: [number, number][] = [
    [-5.6, 7.0],
    [5.6, 7.0],
    [-5.6, -7.0],
    [5.6, -7.0],
  ];

  // 8 octagonal drum-base pinnacle turrets
  const drumPinnacles = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        return [Math.cos(a) * 5.2, Math.sin(a) * 5.2] as [number, number];
      }),
    []
  );

  // 16 subtle dome ribs
  const domeRibs = useMemo(
    () => Array.from({ length: 16 }, (_, i) => (i / 16) * Math.PI * 2),
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (angelGroupRef.current) {
      angelGroupRef.current.rotation.y = t * 0.25;
    }
    // Gentle moonlit water shimmer & expanding fountain ripples
    waterTex.offset.y = (t * 0.03) % 1;
    waterTex.offset.x = Math.sin(t * 0.45) * 0.02;

    rippleRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const cycle = ((t * 0.65 + idx * 0.33) % 1 + 1) % 1;
      const s = 0.4 + cycle * 2.1;
      mesh.scale.set(s, s, 1);
      (mesh.material as THREE.MeshBasicMaterial).opacity = (1 - cycle) * 0.55;
    });

    jetRefs.current.forEach((jet, idx) => {
      if (!jet) return;
      const baseHeight = idx === 1 ? 1.15 : 0.95; // Center fountain slightly taller
      const h = baseHeight + Math.sin(t * 4.8 + idx * 1.4) * 0.14;
      jet.scale.set(1, h, 1);
      jet.position.y = 1.65 * h;
    });
  });

  const marbleColor = "#F2ECE0";
  const marbleShadow = "#D6C9B5";

  return (
    <group name="scene-06-victoria-memorial">
      {/* Formal Queen's Way Garden Ground (safely below road & footpaths) */}
      <mesh position={[4, -0.15, -406]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[170, 92]} />
        <meshStandardMaterial color="#1D3326" roughness={0.88} />
      </mesh>

      {/* Raised Marble Garden Walkways Around the Pool (cleanly outside road & footpath) */}
      <mesh position={[vx + 9.8, 0.08, -389]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4.2, 29.0]} />
        <meshStandardMaterial color="#C8B9A2" roughness={0.82} />
      </mesh>
      <mesh position={[vx + 1.0, 0.08, -376.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[21.5, 3.2]} />
        <meshStandardMaterial color="#C8B9A2" roughness={0.82} />
      </mesh>
      <mesh position={[vx + 1.0, 0.08, -402.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[21.5, 3.2]} />
        <meshStandardMaterial color="#C8B9A2" roughness={0.82} />
      </mesh>

      {/* Luminous Shimmering Reflecting Water Pool & Marble Balustrade */}
      <mesh position={[vx, 0.05, -389]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[15.6, 22.0]} />
        <meshStandardMaterial
          map={waterTex}
          emissive="#256D8C"
          emissiveMap={waterTex}
          emissiveIntensity={0.72}
          roughness={0.14}
          metalness={0.28}
        />
      </mesh>

      {/* 3 Tall Multi-Tier Illuminated Water Fountains & Expanding Ripple Rings */}
      {[-383.5, -389.0, -394.5].map((fz, idx) => (
        <group key={idx} position={[vx, 0.06, fz]}>
          {/* Carved Marble Fountain Nozzle Basin */}
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.45, 0.58, 0.24, 14]} />
            <meshStandardMaterial color={marbleShadow} roughness={0.45} />
          </mesh>
          {/* Animated Tall Central Water Jet + Outward Spray Plume */}
          <group
            ref={(el) => {
              jetRefs.current[idx] = el;
            }}
            position={[0, 1.65, 0]}
          >
            {/* Tall Shimmering Main Geyser Column (3.3m tall) */}
            <mesh>
              <cylinderGeometry args={[0.07, 0.22, 3.3, 12]} />
              <meshStandardMaterial
                color="#E0F7FF"
                emissive="#8AD8F5"
                emissiveIntensity={1.6}
                transparent
                opacity={0.85}
              />
            </mesh>
            {/* Outer Arched Water Veil Fanning Outward */}
            <mesh position={[0, -0.35, 0]}>
              <cylinderGeometry args={[0.75, 0.14, 2.35, 14, 1, true]} />
              <meshStandardMaterial
                color="#BCEBFF"
                emissive="#64C8EB"
                emissiveIntensity={1.25}
                transparent
                opacity={0.42}
                side={THREE.DoubleSide}
              />
            </mesh>
            {/* Luminous Crown Water Burst at Peak */}
            <mesh position={[0, 1.65, 0]}>
              <sphereGeometry args={[0.32, 10, 10]} />
              <meshStandardMaterial
                color="#FFFFFF"
                emissive="#BCEBFF"
                emissiveIntensity={2.0}
                transparent
                opacity={0.78}
              />
            </mesh>
          </group>
          <mesh
            ref={(el) => {
              rippleRefs.current[idx] = el;
            }}
            position={[0, 0.02, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[0.68, 0.9, 24]} />
            <meshBasicMaterial color="#BCEBFF" transparent opacity={0.5} />
          </mesh>
        </group>
      ))}

      {/* Pool Marble Rim Walls */}
      <mesh position={[vx, 0.14, -377.9]}>
        <boxGeometry args={[16.6, 0.28, 0.55]} />
        <meshStandardMaterial color={marbleShadow} roughness={0.45} />
      </mesh>
      <mesh position={[vx, 0.14, -400.1]}>
        <boxGeometry args={[16.6, 0.28, 0.55]} />
        <meshStandardMaterial color={marbleShadow} roughness={0.45} />
      </mesh>
      {[-8.05, 8.05].map((rx, i) => (
        <mesh key={i} position={[vx + rx, 0.14, -389]}>
          <boxGeometry args={[0.55, 0.28, 22.5]} />
          <meshStandardMaterial color={marbleShadow} roughness={0.45} />
        </mesh>
      ))}

      {/* Queen Victoria Bronze-and-Marble Forecourt Statue Pedestal */}
      <group position={[vx, 0, -401.5]}>
        <mesh position={[0, 0.75, 0]}>
          <boxGeometry args={[2.2, 1.5, 2.2]} />
          <meshStandardMaterial color={marbleColor} roughness={0.45} />
        </mesh>
        <mesh position={[0, 1.85, 0]}>
          <cylinderGeometry args={[0.42, 0.55, 0.9, 10]} />
          <meshStandardMaterial color="#4A3E31" metalness={0.7} roughness={0.35} />
        </mesh>
      </group>

      {/* Grand Makrana Marble Victoria Memorial Palace */}
      <group position={[vx, 0, vz]}>
        {/* Broad Terraced Marble Plinth & Ceremonial Grand Staircase */}
        <mesh position={[0, 0.9, 0]} receiveShadow>
          <boxGeometry args={[32.0, 1.8, 20.0]} />
          <meshStandardMaterial color={marbleShadow} roughness={0.48} />
        </mesh>
        <mesh position={[0, 0.5, 11.4]}>
          <boxGeometry args={[11.2, 1.0, 3.8]} />
          <meshStandardMaterial color={marbleColor} roughness={0.44} />
        </mesh>

        {/* Main Cross-Winged Marble Gallery Wings */}
        <mesh position={[0, 4.3, 0]} castShadow={!isMobile}>
          <boxGeometry args={[27.5, 5.2, 14.5]} />
          <meshStandardMaterial color={marbleColor} roughness={0.44} />
        </mesh>
        {/* Front & Side Palladian Arched Loggia Planes */}
        <mesh position={[0, 4.3, 7.28]}>
          <planeGeometry args={[26.5, 4.8]} />
          <meshStandardMaterial map={marbleTex} roughness={0.45} />
        </mesh>
        <mesh position={[0, 4.3, -7.28]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[26.5, 4.8]} />
          <meshStandardMaterial map={marbleTex} roughness={0.45} />
        </mesh>

        {/* Grand North Entrance Portico & Classical Pediment */}
        <mesh position={[0, 4.9, 7.8]}>
          <boxGeometry args={[8.4, 6.4, 2.8]} />
          <meshStandardMaterial color={marbleColor} roughness={0.42} />
        </mesh>
        <mesh position={[0, 8.6, 7.8]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[5.8, 2.4, 4]} />
          <meshStandardMaterial color={marbleShadow} roughness={0.46} />
        </mesh>
        {/* Warmly Lit Recessed Entrance Archway */}
        <mesh position={[0, 3.8, 9.24]}>
          <boxGeometry args={[3.6, 4.2, 0.2]} />
          <meshStandardMaterial
            color="#FFE5AE"
            emissive="#E9A84B"
            emissiveIntensity={1.35}
          />
        </mesh>

        {/* Classical Fluted Marble Colonnade Pillars Across Front Facade */}
        {[-12.2, -9.8, -7.4, -5.0, 5.0, 7.4, 9.8, 12.2].map((px, idx) => (
          <mesh key={idx} position={[px, 4.3, 7.55]}>
            <cylinderGeometry args={[0.25, 0.3, 5.2, 10]} />
            <meshStandardMaterial color="#F7F2E9" roughness={0.38} />
          </mesh>
        ))}

        {/* Tall Central Octagonal Drum */}
        <mesh position={[0, 9.6, 0]}>
          <cylinderGeometry args={[5.2, 5.6, 6.2, 8]} />
          <meshStandardMaterial map={marbleTex} roughness={0.42} />
        </mesh>
        {/* Drum Cornice Ring */}
        <mesh position={[0, 12.75, 0]}>
          <cylinderGeometry args={[5.45, 5.45, 0.45, 8]} />
          <meshStandardMaterial color={marbleShadow} roughness={0.45} />
        </mesh>

        {/* 8 Miniature Drum-Base Pinnacle Turrets */}
        {drumPinnacles.map(([px, pz], i) => (
          <group key={i} position={[px, 12.9, pz]}>
            <mesh position={[0, 0.7, 0]}>
              <cylinderGeometry args={[0.32, 0.38, 1.4, 8]} />
              <meshStandardMaterial color={marbleColor} roughness={0.42} />
            </mesh>
            <mesh position={[0, 1.5, 0]}>
              <sphereGeometry args={[0.34, 10, 8]} />
              <meshStandardMaterial color="#F7F2E9" roughness={0.38} />
            </mesh>
          </group>
        ))}

        {/* Grand Central Ribbed Makrana Marble Dome */}
        <mesh position={[0, 12.9, 0]}>
          <sphereGeometry args={[5.0, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
          <meshStandardMaterial color="#F7F2E9" roughness={0.34} metalness={0.08} />
        </mesh>
        {domeRibs.map((ang, i) => (
          <mesh key={i} position={[0, 12.9, 0]} rotation={[0, ang, 0]}>
            <torusGeometry args={[5.02, 0.055, 6, 20, Math.PI * 0.54]} />
            <meshStandardMaterial color={marbleShadow} roughness={0.45} />
          </mesh>
        ))}

        {/* Octagonal Dome Lantern Cupola */}
        <mesh position={[0, 18.0, 0]}>
          <cylinderGeometry args={[0.72, 0.92, 1.5, 8]} />
          <meshStandardMaterial color={marbleColor} roughness={0.4} />
        </mesh>

        {/* Golden Spire & Rotating Winged Angel of Victory (Bijoyini) */}
        <mesh position={[0, 19.2, 0]}>
          <cylinderGeometry args={[0.08, 0.22, 1.7, 8]} />
          <meshStandardMaterial color="#E9A84B" metalness={0.86} roughness={0.2} />
        </mesh>
        <group ref={angelGroupRef} position={[0, 20.3, 0]}>
          <mesh>
            <cylinderGeometry args={[0.14, 0.22, 0.85, 8]} />
            <meshStandardMaterial
              color="#FFE29A"
              emissive="#C6A36A"
              emissiveIntensity={1.6}
              metalness={0.85}
            />
          </mesh>
          {/* Outstretched Golden Wings */}
          <mesh position={[0, 0.22, 0]} rotation={[0, 0, 0.25]}>
            <boxGeometry args={[1.35, 0.16, 0.14]} />
            <meshStandardMaterial
              color="#FFE29A"
              emissive="#E9A84B"
              emissiveIntensity={1.6}
              metalness={0.85}
            />
          </mesh>
        </group>

        {/* Four Iconic Open-Pillared Corner Octagonal Chhatri Cupolas */}
        {chhatriOffsets.map(([cx, cz], idx) => (
          <group key={idx} position={[cx, 6.9, cz]}>
            {/* Base Drum */}
            <mesh position={[0, 0.6, 0]}>
              <cylinderGeometry args={[1.95, 2.1, 1.2, 8]} />
              <meshStandardMaterial color={marbleColor} roughness={0.44} />
            </mesh>
            {/* 8 Open Slender Pillars */}
            {Array.from({ length: 8 }, (_, pIdx) => {
              const pa = (pIdx / 8) * Math.PI * 2;
              return (
                <mesh
                  key={pIdx}
                  position={[Math.cos(pa) * 1.5, 2.0, Math.sin(pa) * 1.5]}
                >
                  <cylinderGeometry args={[0.1, 0.12, 2.2, 8]} />
                  <meshStandardMaterial color="#F7F2E9" roughness={0.38} />
                </mesh>
              );
            })}
            {/* Chhatri Eaves Cornice */}
            <mesh position={[0, 3.15, 0]}>
              <cylinderGeometry args={[2.1, 1.9, 0.3, 8]} />
              <meshStandardMaterial color={marbleShadow} roughness={0.44} />
            </mesh>
            {/* Lotus-Bud Dome + Finial */}
            <mesh position={[0, 3.3, 0]}>
              <sphereGeometry args={[1.75, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
              <meshStandardMaterial color="#F7F2E9" roughness={0.36} />
            </mesh>
            <mesh position={[0, 5.2, 0]}>
              <coneGeometry args={[0.14, 0.6, 8]} />
              <meshStandardMaterial color="#E9A84B" metalness={0.8} />
            </mesh>
          </group>
        ))}

        {/* Four Mid-Wing Domed Pavilion Turrets */}
        {wingTurretOffsets.map(([tx, tz], idx) => (
          <group key={idx} position={[tx, 6.9, tz]}>
            <mesh position={[0, 1.0, 0]}>
              <cylinderGeometry args={[0.85, 0.92, 2.0, 8]} />
              <meshStandardMaterial color={marbleColor} roughness={0.44} />
            </mesh>
            <mesh position={[0, 2.05, 0]}>
              <sphereGeometry args={[0.85, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
              <meshStandardMaterial color="#F7F2E9" roughness={0.38} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Warm Golden & Moonlight Uplighting */}
      {!isMobile && (
        <>
          <pointLight position={[vx, 7.5, -396]} color="#FFF3D6" intensity={30} distance={62} decay={1.3} />
          <pointLight position={[vx, 17, -404]} color="#E9A84B" intensity={22} distance={50} decay={1.4} />
        </>
      )}

      {/* Garden Visitors Strolling on Marble Walkways (outside water pool) */}
      <StylizedPerson position={[vx + 9.2, 0.08, -384]} rotationY={-0.6} shirtColor="#FAF3E8" role="female" />
      <StylizedPerson position={[vx + 10.2, 0.08, -386]} rotationY={-0.8} shirtColor="#A52A2A" role="male" />
      <StylizedPerson position={[vx + 9.6, 0.08, -392]} rotationY={-0.7} shirtColor="#38BDF8" role="kid" />
      <StylizedPerson position={[vx - 3.2, 0.08, -402.0]} rotationY={0.2} shirtColor="#E9A84B" role="female" />
      <StylizedPerson position={[vx + 3.4, 0.08, -402.0]} rotationY={-0.3} shirtColor="#FAF3E8" role="male" />

      {/* Formal Garden Trees & Queen's Way Trident Lamps (outside footpaths) */}
      <KolkataTree position={[-10.5, 0, -384]} scale={1.15} />
      <KolkataTree position={[32, 0, -386]} scale={1.2} />
      <KolkataTree position={[-10.5, 0, -408]} scale={1.3} banyan />
      <KolkataTree position={[34, 0, -412]} scale={1.25} />

      <HeritageLamp position={[8.6, 0.08, -380]} />
      <HeritageLamp position={[8.6, 0.08, -396]} />
      <HeritageLamp position={[28.5, 0.08, -384]} />
    </group>
  );
};
