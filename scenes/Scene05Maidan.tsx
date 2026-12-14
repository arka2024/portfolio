"use client";

import React, { useMemo, useRef, useEffect } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { createGlowTexture } from "@/lib/textures";
import { HeritageLamp, KolkataTree } from "./SharedProps";

/**
 * SCENE 05 — KOLKATA MAIDAN: THE SPACE FOR IDEAS (Peak Atmosphere)
 * Vast tranquil emerald lawns, spreading banyan trees with aerial roots,
 * Chowringhee skyline silhouette (including The 42 high-rise), blue-and-white
 * Kolkata trident lamps, and golden twilight fireflies.
 */
export const Scene05Maidan: React.FC<{ isMobile?: boolean }> = ({
  isMobile = false,
}) => {
  const particlesRef = useRef<THREE.Points>(null);
  const glowTex = useMemo(() => createGlowTexture(), []);

  const particleGeo = useMemo(() => {
    const count = isMobile ? 85 : 220;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = Math.sin(i * 12.9898) * 0.5 * 82;
      positions[i * 3 + 1] = 0.6 + ((i * 7.23) % 6.0);
      positions[i * 3 + 2] = -312 - ((i * 19.7) % 68);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [isMobile]);

  useEffect(() => {
    return () => {
      particleGeo.dispose();
    };
  }, [particleGeo]);

  useFrame((state) => {
    if (particlesRef.current) {
      const t = state.clock.elapsedTime;
      particlesRef.current.position.x = Math.sin(t * 0.35) * 1.4;
      particlesRef.current.position.y = Math.cos(t * 0.6) * 0.25;
    }
  });

  const treeSpots: [number, number, number, number, boolean][] = [
    [-16, 0, -320, 1.25, true],
    [13, 0, -324, 1.1, false],
    [-22, 0, -338, 1.4, true],
    [17, 0, -342, 1.2, false],
    [-14, 0, -356, 1.15, true],
    [22, 0, -360, 1.35, false],
    [-28, 0, -368, 1.45, true],
  ];

  // Chowringhee Skyline Silhouettes with subtle lit crown beacons (including The 42)
  const skylineBuildings: [number, number, number, number][] = [
    [-46, 18, -334, 9],
    [-54, 42, -348, 8], // Tall Chowringhee tower silhouette
    [-44, 15, -364, 9],
    [42, 20, -330, 10],
    [50, 30, -352, 12],
    [45, 16, -370, 9],
  ];

  return (
    <group name="scene-05-maidan">
      {/* Expansive Maidan Emerald Lawn (safely below road & footpaths) */}
      <mesh position={[0, -0.15, -346]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[200, 92]} />
        <meshStandardMaterial color="#1F3628" roughness={0.92} />
      </mesh>

      <mesh position={[-14, -0.13, -345]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[19, 24]} />
        <meshStandardMaterial color="#274332" roughness={0.95} />
      </mesh>
      <mesh position={[18, -0.13, -352]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[21, 24]} />
        <meshStandardMaterial color="#274332" roughness={0.95} />
      </mesh>

      {treeSpots.map(([tx, ty, tz, sc, banyan], idx) => (
        <KolkataTree key={idx} position={[tx, ty, tz]} scale={sc} banyan={banyan} />
      ))}

      {/* Chowringhee Boulevard Lamps */}
      <HeritageLamp position={[-6.8, 0, -324]} />
      <HeritageLamp position={[3.6, 0, -342]} />
      <HeritageLamp position={[-6.2, 0, -360]} />

      {/* Distant Chowringhee Skyline with Lit Rooftop Crowns */}
      {skylineBuildings.map(([bx, bh, bz, bw], idx) => (
        <group key={idx} position={[bx, bh / 2, bz]}>
          <mesh>
            <boxGeometry args={[bw, bh, bw * 0.85]} />
            <meshStandardMaterial color="#131B26" roughness={0.85} />
          </mesh>
          <mesh position={[0, bh / 2 + 0.3, 0]}>
            <boxGeometry args={[bw * 0.65, 0.4, bw * 0.55]} />
            <meshStandardMaterial
              color="#FFE29A"
              emissive="#E9A84B"
              emissiveIntensity={1.6}
            />
          </mesh>
        </group>
      ))}

      {/* Gentle Twilight Breeze / Golden Firefly Particles */}
      <points ref={particlesRef} geometry={particleGeo}>
        <pointsMaterial
          map={glowTex}
          color="#E9A84B"
          size={0.58}
          transparent
          opacity={0.78}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
};
