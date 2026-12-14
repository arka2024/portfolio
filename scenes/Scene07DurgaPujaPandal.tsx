"use client";

import React, { useMemo, useRef, useEffect, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import {
  createAlponaTexture,
  createGlowTexture,
  createPujaLightGateTexture,
} from "@/lib/textures";
import {
  HeritageLamp,
  PujaToranArch,
  StylizedPerson,
  TuniLightCanopy,
} from "./SharedProps";

/**
 * SCENE 07 — THE GRAND FINALE: DURGA PUJA PANDAL
 * Displays the user's Maa Durga Pratima (/images/durga-maa.jpg) inside a grand
 * gold-framed Chalchitra sanctum (with zero primitive statues), surrounded by
 * live Puja rituals: Purohit performing Pancha-Pradip Aarti, swaying Dhunuchi
 * dancers, Dhaak & Kanshor musicians, Mangal Kalash pots, marigold garlands,
 * brass bells, and a large brightly lit Bengali Alpona mandala in front.
 */
export const Scene07DurgaPujaPandal: React.FC<{ isMobile?: boolean }> = ({
  isMobile = false,
}) => {
  const emberRef = useRef<THREE.Points>(null);
  const aartiArmRef = useRef<THREE.Group>(null);
  const dhunuchiLeftRef = useRef<THREE.Group>(null);
  const dhunuchiRightRef = useRef<THREE.Group>(null);
  const dhaakiLeftRef = useRef<THREE.Group>(null);
  const dhaakiRightRef = useRef<THREE.Group>(null);

  const alponaTex = useMemo(() => createAlponaTexture(), []);
  const glowTex = useMemo(() => createGlowTexture(), []);
  const gateTex = useMemo(() => createPujaLightGateTexture(), []);

  const [durgaTex, setDurgaTex] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(
      "/images/durga-maa.jpg",
      (loaded) => {
        if (!active) {
          loaded.dispose();
          return;
        }
        loaded.colorSpace = THREE.SRGBColorSpace;
        loaded.needsUpdate = true;
        setDurgaTex(loaded);
      },
      undefined,
      () => {
        // Keep graceful warm sanctum backdrop if texture fails to load
      }
    );
    return () => {
      active = false;
      setDurgaTex((prev) => {
        prev?.dispose();
        return null;
      });
    };
  }, []);

  const emberGeo = useMemo(() => {
    const count = isMobile ? 80 : 200;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = Math.sin(i * 19.3) * 0.5 * 22;
      positions[i * 3 + 1] = 0.5 + ((i * 3.7) % 11);
      positions[i * 3 + 2] = -466 - ((i * 5.9) % 28);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [isMobile]);

  useEffect(() => {
    return () => {
      emberGeo.dispose();
    };
  }, [emberGeo]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (emberRef.current) {
      emberRef.current.position.y = (t * 0.65) % 2.4;
      emberRef.current.rotation.y = Math.sin(t * 0.3) * 0.05;
    }
    // Purohit performing circular Pancha-Pradip Aarti in front of Maa Durga
    if (aartiArmRef.current) {
      aartiArmRef.current.position.x = Math.cos(t * 2.1) * 0.42;
      aartiArmRef.current.position.y = 1.55 + Math.sin(t * 2.1) * 0.42;
    }
    // Swaying Dhunuchi Naach ritual dancers
    if (dhunuchiLeftRef.current) {
      dhunuchiLeftRef.current.rotation.y = 0.6 + Math.sin(t * 2.4) * 0.28;
      dhunuchiLeftRef.current.rotation.z = Math.sin(t * 4.8) * 0.06;
    }
    if (dhunuchiRightRef.current) {
      dhunuchiRightRef.current.rotation.y = -0.6 - Math.sin(t * 2.4 + 1.0) * 0.28;
      dhunuchiRightRef.current.rotation.z = Math.cos(t * 4.8) * 0.06;
    }
    // Dhaak drummers swaying to the festival beat
    if (dhaakiLeftRef.current) {
      dhaakiLeftRef.current.rotation.z = Math.sin(t * 5.5) * 0.05;
    }
    if (dhaakiRightRef.current) {
      dhaakiRightRef.current.rotation.z = -Math.sin(t * 5.5) * 0.05;
    }
  });

  // Marigold garland bead positions draping across Pandal columns
  const marigoldBeads = useMemo(() => {
    const pts: [number, number, number, string][] = [];
    const spans: [number, number][] = [
      [-8.6, -4.8],
      [-4.8, 4.8],
      [4.8, 8.6],
    ];
    spans.forEach(([x1, x2]) => {
      for (let i = 0; i <= 10; i++) {
        const u = i / 10;
        const x = THREE.MathUtils.lerp(x1, x2, u);
        const sag = Math.sin(u * Math.PI) * 0.85;
        pts.push([x, 6.9 - sag, 5.45, i % 2 === 0 ? "#FF9E1B" : "#E64A19"]);
      }
    });
    return pts;
  }, []);

  return (
    <group name="scene-07-durga-puja-pandal">
      {/* Pandal Courtyard Paving (safely below road & footpaths) */}
      <mesh position={[0, -0.14, -478]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[110, 92]} />
        <meshStandardMaterial color="#23161A" roughness={0.65} metalness={0.15} />
      </mesh>

      {/* Entrance Chandannagar Toran & Courtyard Tuni Canopy */}
      <PujaToranArch position={[0, 0, -454]} width={13.5} />
      <TuniLightCanopy
        zStart={-456}
        zEnd={-484}
        xCenter={0}
        span={15}
        rows={isMobile ? 5 : 9}
        height={7.4}
      />

      {/* ════════════════════════════════════════════════════════════════
          GRAND BENGALI ALPONA MANDALA IN FRONT OF THE PANDAL
         ════════════════════════════════════════════════════════════════ */}
      <group position={[0, 0.03, -473]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[10.4, 56]} />
          <meshStandardMaterial
            map={alponaTex}
            emissive="#FAF3E8"
            emissiveMap={alponaTex}
            emissiveIntensity={0.38}
            roughness={0.5}
          />
        </mesh>
        {/* Outer Gold Ceremonial Border Ring */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <ringGeometry args={[10.3, 10.6, 56]} />
          <meshBasicMaterial color="#E9A84B" />
        </mesh>
      </group>

      {/* Grand Stepped Bengali Pandal Pavilion */}
      <group position={[0, 0, -492]}>
        {/* Crimson & Ivory Altar Plinth */}
        <mesh position={[0, 0.55, 0]} receiveShadow>
          <boxGeometry args={[24, 1.1, 14]} />
          <meshStandardMaterial color="#7D1E1E" roughness={0.62} />
        </mesh>
        <mesh position={[0, 1.14, 0]}>
          <boxGeometry args={[22.4, 0.16, 12.6]} />
          <meshStandardMaterial color="#F4EBDD" roughness={0.48} />
        </mesh>
        {/* Wide Ceremonial Front Steps */}
        <mesh position={[0, 0.3, 7.6]}>
          <boxGeometry args={[11.5, 0.6, 1.8]} />
          <meshStandardMaterial color="#E6D8C5" roughness={0.55} />
        </mesh>

        {/* Ornate Front Columns with Gold Capitals */}
        {[-8.8, -4.8, 4.8, 8.8].map((px, idx) => (
          <group key={idx} position={[px, 4.6, 5.4]}>
            <mesh>
              <cylinderGeometry args={[0.38, 0.46, 7.2, 12]} />
              <meshStandardMaterial color="#F4EBDD" roughness={0.42} />
            </mesh>
            <mesh position={[0, 3.2, 0]}>
              <cylinderGeometry args={[0.55, 0.42, 0.65, 12]} />
              <meshStandardMaterial color="#C6A36A" metalness={0.65} roughness={0.28} />
            </mesh>
            <mesh position={[0, -3.2, 0]}>
              <cylinderGeometry args={[0.48, 0.56, 0.7, 12]} />
              <meshStandardMaterial color="#A52A2A" roughness={0.5} />
            </mesh>
          </group>
        ))}

        {/* Marigold Garlands Draped Across Columns */}
        {marigoldBeads.map(([mx, my, mz, mcol], i) => (
          <mesh key={i} position={[mx, my, mz]}>
            <sphereGeometry args={[0.16, 8, 8]} />
            <meshStandardMaterial color={mcol} roughness={0.7} />
          </mesh>
        ))}

        {/* Mangal Kalash (Sacred Brass Pots with Coconut & Mango Leaves) at Entrance */}
        {[-5.6, 5.6].map((kx, idx) => (
          <group key={idx} position={[kx, 1.25, 6.2]}>
            <mesh position={[0, 0.26, 0]}>
              <sphereGeometry args={[0.26, 12, 12]} />
              <meshStandardMaterial color="#C6A36A" metalness={0.75} roughness={0.28} />
            </mesh>
            <mesh position={[0, 0.56, 0]}>
              <sphereGeometry args={[0.14, 10, 10]} />
              <meshStandardMaterial color="#2D5A36" roughness={0.7} />
            </mesh>
          </group>
        ))}

        {/* Flanking Chandannagar Light Panels */}
        {[-6.8, 6.8].map((wx, idx) => (
          <mesh key={idx} position={[wx, 4.5, 4.9]}>
            <planeGeometry args={[2.8, 5.6]} />
            <meshBasicMaterial map={gateTex} />
          </mesh>
        ))}

        {/* Pandal Side & Back Walls */}
        <mesh position={[0, 4.8, -5.2]}>
          <boxGeometry args={[22.0, 8.0, 0.8]} />
          <meshStandardMaterial color="#5E1717" roughness={0.72} />
        </mesh>
        <mesh position={[-10.4, 4.8, 0]}>
          <boxGeometry args={[0.8, 8.0, 11.4]} />
          <meshStandardMaterial color="#701B1B" roughness={0.72} />
        </mesh>
        <mesh position={[10.4, 4.8, 0]}>
          <boxGeometry args={[0.8, 8.0, 11.4]} />
          <meshStandardMaterial color="#701B1B" roughness={0.72} />
        </mesh>

        {/* Stepped Bengali Chala Roof Tiers */}
        <mesh position={[0, 9.0, 0]}>
          <boxGeometry args={[24.0, 1.6, 13.8]} />
          <meshStandardMaterial color="#A52A2A" roughness={0.58} />
        </mesh>
        <mesh position={[0, 10.6, 0]}>
          <boxGeometry args={[17.8, 1.6, 10.6]} />
          <meshStandardMaterial color="#F4EBDD" roughness={0.5} />
        </mesh>
        <mesh position={[0, 12.7, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[9.0, 3.4, 4]} />
          <meshStandardMaterial color="#C6A36A" metalness={0.48} roughness={0.32} />
        </mesh>
        <mesh position={[0, 14.9, 0]}>
          <sphereGeometry args={[0.48, 14, 14]} />
          <meshStandardMaterial
            color="#FFE29A"
            emissive="#E9A84B"
            emissiveIntensity={1.8}
            metalness={0.8}
          />
        </mesh>

        {/* Hanging Brass Diya Chandeliers & Temple Ghonta Bells */}
        {[-3.4, 0, 3.4].map((dx, idx) => (
          <group key={idx} position={[dx, 7.2, 4.2]}>
            <mesh>
              <cylinderGeometry args={[0.03, 0.03, 1.4, 6]} />
              <meshStandardMaterial color="#C6A36A" metalness={0.8} />
            </mesh>
            <mesh position={[0, -0.78, 0]}>
              <coneGeometry args={[0.24, 0.35, 12]} />
              <meshStandardMaterial color="#E9A84B" metalness={0.82} roughness={0.25} />
            </mesh>
          </group>
        ))}

        {/* ════════════════════════════════════════════════════════════════
            MAA DURGA PRATIMA PHOTO SANCTUM (USER-PROVIDED DURGA MAA)
           ════════════════════════════════════════════════════════════════ */}
        <group position={[0, 4.75, -1.6]}>
          {/* Carved Antique Gold Sanctuary Frame */}
          <mesh position={[0, 0, -0.18]}>
            <boxGeometry args={[11.2, 7.4, 0.24]} />
            <meshStandardMaterial color="#C6A36A" metalness={0.72} roughness={0.28} />
          </mesh>
          {/* Crimson Inner Velvet Trim */}
          <mesh position={[0, 0, -0.08]}>
            <boxGeometry args={[10.5, 6.8, 0.12]} />
            <meshStandardMaterial color="#5E1115" roughness={0.65} />
          </mesh>
          {/* Radiant Golden Chalchitra Crown Arch Above Frame */}
          <mesh position={[0, 3.3, 0.02]}>
            <torusGeometry args={[3.8, 0.16, 10, 32, Math.PI]} />
            <meshStandardMaterial
              color="#FFE29A"
              emissive="#E9A84B"
              emissiveIntensity={1.8}
              metalness={0.75}
            />
          </mesh>
          {/* High-Res Maa Durga Pratima Panel */}
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[10.0, 6.45]} />
            {durgaTex ? (
              <meshBasicMaterial map={durgaTex} />
            ) : (
              <meshStandardMaterial
                color="#A52A2A"
                emissive="#E9A84B"
                emissiveIntensity={0.4}
              />
            )}
          </mesh>
        </group>

        {/* Twin Brass Aarti Pradip Stands Flanking the Sanctum */}
        {[-5.4, 5.4].map((lx, idx) => (
          <group key={idx} position={[lx, 1.25, 1.2]}>
            <mesh position={[0, 0.75, 0]}>
              <cylinderGeometry args={[0.07, 0.22, 1.5, 10]} />
              <meshStandardMaterial color="#C6A36A" metalness={0.78} roughness={0.25} />
            </mesh>
            <mesh position={[0, 1.58, 0]}>
              <sphereGeometry args={[0.2, 10, 10]} />
              <meshStandardMaterial
                color="#FFF4D1"
                emissive="#FFAE42"
                emissiveIntensity={3.4}
              />
            </mesh>
          </group>
        ))}

        {/* Pushpanjali Flower Offering Trays on Altar Steps */}
        {[-2.2, 2.2].map((tx, idx) => (
          <group key={idx} position={[tx, 1.28, 3.6]}>
            <mesh>
              <cylinderGeometry args={[0.48, 0.36, 0.1, 14]} />
              <meshStandardMaterial color="#C6A36A" metalness={0.75} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.12, 0]}>
              <sphereGeometry args={[0.26, 10, 8]} />
              <meshStandardMaterial color="#FF6B2B" roughness={0.8} />
            </mesh>
          </group>
        ))}

        {/* Purohit (Priest) Performing Live Pancha-Pradip Aarti Ritual */}
        <group position={[1.4, 1.2, 3.2]}>
          <StylizedPerson position={[0, 0, 0]} rotationY={Math.PI} shirtColor="#FAF3E8" role="male" />
          {/* Crimson Uttariya Shawl */}
          <mesh position={[0, 1.28, -0.14]}>
            <boxGeometry args={[0.42, 0.4, 0.12]} />
            <meshStandardMaterial color="#A52A2A" roughness={0.6} />
          </mesh>
          {/* Animated Circular Pancha-Pradip Aarti Lamp */}
          <group ref={aartiArmRef} position={[0, 1.55, -0.55]}>
            <mesh>
              <cylinderGeometry args={[0.16, 0.08, 0.12, 10]} />
              <meshStandardMaterial color="#C6A36A" metalness={0.8} />
            </mesh>
            <mesh position={[0, 0.14, 0]}>
              <sphereGeometry args={[0.18, 10, 10]} />
              <meshStandardMaterial
                color="#FFF4D1"
                emissive="#FFAE42"
                emissiveIntensity={3.8}
              />
            </mesh>
          </group>
        </group>
      </group>

      {/* ════════════════════════════════════════════════════════════════
          COURTYARD PUJA RITUALS: DHUNUCHI NAACH & DHAAK PLAYERS
         ════════════════════════════════════════════════════════════════ */}
      {/* Swaying Dhunuchi Naach Dancers Flanking the Alpona (Lal-Paar & Silk Sarees) */}
      <group ref={dhunuchiLeftRef} position={[-4.2, 0, -478]}>
        <StylizedPerson position={[0, 0, 0]} rotationY={0.5} shirtColor="#FAF3E8" role="female" />
        <mesh position={[0.28, 1.25, -0.35]}>
          <cylinderGeometry args={[0.14, 0.08, 0.24, 10]} />
          <meshStandardMaterial color="#8B4513" roughness={0.8} />
        </mesh>
        <mesh position={[0.28, 1.44, -0.35]}>
          <sphereGeometry args={[0.16, 8, 8]} />
          <meshStandardMaterial color="#FFE29A" emissive="#FF7A1A" emissiveIntensity={3.4} />
        </mesh>
      </group>

      <group ref={dhunuchiRightRef} position={[4.2, 0, -478]}>
        <StylizedPerson position={[0, 0, 0]} rotationY={-0.5} shirtColor="#D97706" role="female" />
        <mesh position={[-0.28, 1.25, -0.35]}>
          <cylinderGeometry args={[0.14, 0.08, 0.24, 10]} />
          <meshStandardMaterial color="#8B4513" roughness={0.8} />
        </mesh>
        <mesh position={[-0.28, 1.44, -0.35]}>
          <sphereGeometry args={[0.16, 8, 8]} />
          <meshStandardMaterial color="#FFE29A" emissive="#FF7A1A" emissiveIntensity={3.4} />
        </mesh>
      </group>

      {/* Ceremonial Dhaak & Kanshor Musicians (Panjabi & Dhuti) */}
      <group ref={dhaakiLeftRef} position={[-6.8, 0, -482]}>
        <StylizedPerson position={[0, 0, 0]} rotationY={0.6} shirtColor="#F4EBDD" role="male" />
        <mesh position={[0.3, 1.05, 0.18]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.25, 0.25, 0.58, 12]} />
          <meshStandardMaterial color="#A52A2A" roughness={0.55} />
        </mesh>
      </group>

      <group ref={dhaakiRightRef} position={[6.8, 0, -482]}>
        <StylizedPerson position={[0, 0, 0]} rotationY={-0.6} shirtColor="#E9A84B" role="male" />
        <mesh position={[-0.3, 1.05, 0.18]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.25, 0.25, 0.58, 12]} />
          <meshStandardMaterial color="#A52A2A" roughness={0.55} />
        </mesh>
      </group>

      {/* Courtyard Trident Lamps & Illuminated Passage Lanterns */}
      <HeritageLamp position={[-8.6, 0, -460]} />
      <HeritageLamp position={[8.6, 0, -460]} />
      <HeritageLamp position={[-8.6, 0, -472]} />
      <HeritageLamp position={[8.6, 0, -472]} />

      {!isMobile && (
        <>
          <pointLight position={[0, 6.8, -486]} color="#FFE29A" intensity={40} distance={54} decay={1.25} />
          <pointLight position={[0, 5.2, -468]} color="#FFAE52" intensity={24} distance={42} decay={1.35} />
          <pointLight position={[0, 5.0, -445]} color="#E9A84B" intensity={16} distance={36} decay={1.4} />
        </>
      )}

      <points ref={emberRef} geometry={emberGeo}>
        <pointsMaterial
          map={glowTex}
          color="#E9A84B"
          size={0.54}
          transparent
          opacity={0.85}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
};
