"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { MARKET_STALLS, MARKET_STALL_COORDS } from "@/data/journey";
import { journeyStore } from "@/lib/journeyStore";
import {
  createBrickFacadeTexture,
  createSignboardTexture,
  createTechPlaqueTexture,
} from "@/lib/textures";
import {
  HeritageLamp,
  PujaToranArch,
  StylizedPerson,
  TuniLightCanopy,
} from "./SharedProps";

/**
 * SCENE 03 — NEW MARKET & FESTIVE CENTRAL KOLKATA STREETS
 * Features 6 interactive Bazaar Stalls equipped with physical 2-tier 3D Tech Racks
 * displaying glowing tech plaques & hardware/AI/DB artifacts. Clicking any stall
 * (in 3D or in the Bazaar card) visits that stall's showcase rack directly.
 */
export const Scene03NewMarket: React.FC<{ isMobile?: boolean }> = ({
  isMobile = false,
}) => {
  const tramRef = useRef<THREE.Group>(null);
  const brickTex = useMemo(() => createBrickFacadeTexture(), []);

  const newMarketHeaderTex = useMemo(
    () =>
      createSignboardTexture(
        "new-market-main-v2",
        "নিউ মার্কেট",
        "SIR STUART HOGG MARKET • KOLKATA",
        "#6E1E1E",
        "#C6A36A",
        "#F4EBDD"
      ),
    []
  );

  const heritageShopTex = useMemo(
    () =>
      createSignboardTexture(
        "heritage-sweet-shop",
        "ভোজহরি মিষ্টান্ন ভাণ্ডার",
        "ESTABLISHED 1924 • DHARAMTALA",
        "#1B2B22",
        "#E9A84B",
        "#F4EBDD"
      ),
    []
  );

  const stallTextures = useMemo(
    () =>
      MARKET_STALLS.map((stall) =>
        createSignboardTexture(
          stall.id,
          stall.bengaliSign,
          stall.title.toUpperCase(),
          "#1B1418",
          stall.accentHex,
          "#F4EBDD"
        )
      ),
    []
  );

  const rackPlaqueTextures = useMemo(
    () =>
      MARKET_STALLS.map((stall) =>
        createTechPlaqueTexture(
          stall.id,
          stall.title,
          stall.skills,
          stall.accentHex
        )
      ),
    []
  );

  useFrame((state) => {
    if (tramRef.current) {
      tramRef.current.position.z = -172 - Math.sin(state.clock.elapsedTime * 0.25) * 18;
    }
  });

  return (
    <group name="scene-03-new-market">
      {/* Warm Lit Paved New Market Plaza & Sidewalks (safely below road & raised footpaths) */}
      <mesh position={[4, -0.16, -188]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[86, 98]} />
        <meshStandardMaterial color="#202632" roughness={0.5} metalness={0.15} />
      </mesh>
      {/* Left & Right Pedestrian Promenade Pavements */}
      <mesh position={[-3.8, -0.12, -188]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[6.4, 72]} />
        <meshStandardMaterial color="#2E3542" roughness={0.75} />
      </mesh>
      <mesh position={[12.8, -0.12, -188]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[6.4, 72]} />
        <meshStandardMaterial color="#2E3542" roughness={0.75} />
      </mesh>

      {/* Chandannagar Illuminated Puja Toran Arches */}
      <PujaToranArch position={[4.2, 0, -158]} rotationY={0.08} />
      <PujaToranArch position={[5.2, 0, -180]} rotationY={-0.04} />
      <PujaToranArch position={[4.0, 0, -206]} rotationY={-0.12} />

      {/* Dense Overhead Tuni Light Curtains */}
      <TuniLightCanopy zStart={-156} zEnd={-216} xCenter={4.6} span={12} rows={isMobile ? 6 : 12} />

      {/* Sir Stuart Hogg Market (New Market) Red-Brick Arcade & Gothic Clock Tower */}
      <group position={[19.5, 0, -184]}>
        <mesh position={[0, 4.8, 0]}>
          <boxGeometry args={[7.0, 9.6, 36]} />
          <meshStandardMaterial color="#853128" roughness={0.78} />
        </mesh>
        {[-12, 0, 12].map((fz, i) => (
          <mesh key={i} position={[-3.54, 4.8, fz]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[12, 9.2]} />
            <meshStandardMaterial map={brickTex} roughness={0.72} />
          </mesh>
        ))}
        <mesh position={[-3.55, 9.4, 0]}>
          <boxGeometry args={[0.35, 0.7, 36.2]} />
          <meshStandardMaterial color="#E6D5BA" roughness={0.55} />
        </mesh>
        <mesh position={[-3.55, 10.6, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[2.2, 2.2, 0.4, 3]} />
          <meshStandardMaterial color="#8A3229" roughness={0.7} />
        </mesh>
        <group position={[-0.6, 12.6, 0]}>
          <mesh>
            <boxGeometry args={[4.2, 6.4, 4.2]} />
            <meshStandardMaterial color="#853128" roughness={0.72} />
          </mesh>
          <mesh position={[0, 4.6, 0]}>
            <coneGeometry args={[2.9, 3.4, 4]} />
            <meshStandardMaterial color="#242C36" roughness={0.45} metalness={0.3} />
          </mesh>
          <mesh position={[-2.15, 0.8, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <circleGeometry args={[0.92, 20]} />
            <meshStandardMaterial
              color="#FFF4D1"
              emissive="#E9A84B"
              emissiveIntensity={1.8}
            />
          </mesh>
        </group>
        <mesh position={[-3.6, 5.4, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[11.2, 3.4]} />
          <meshBasicMaterial map={newMarketHeaderTex} />
        </mesh>
      </group>

      {/* Left Side Colonial Kolkata Verandah Shopfronts */}
      {[-162, -177, -193, -210].map((bz, idx) => (
        <group key={idx} position={[-10.2, 0, bz]}>
          <mesh position={[0, 5.6, 0]}>
            <boxGeometry args={[6.8, 11.2, 12]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? "#2D363F" : "#44322B"}
              roughness={0.78}
            />
          </mesh>
          {[3.4, 6.8].map((wy, wIdx) => (
            <mesh key={wIdx} position={[3.45, wy, 0]}>
              <boxGeometry args={[0.25, 2.0, 8.2]} />
              <meshStandardMaterial
                color="#FFE2A4"
                emissive="#E9A84B"
                emissiveIntensity={0.95}
              />
            </mesh>
          ))}
          {idx === 1 && (
            <mesh position={[3.55, 2.4, 0]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[6.2, 1.8]} />
              <meshBasicMaterial map={heritageShopTex} />
            </mesh>
          )}
        </group>
      ))}

      {/* Animated Double-Coach Kolkata Heritage Tram with Pantograph */}
      <group ref={tramRef} position={[-5.4, 0.25, -182]} rotation={[0, 0.05, 0]}>
        <mesh position={[0, 1.5, 0]}>
          <boxGeometry args={[2.2, 2.45, 9.6]} />
          <meshStandardMaterial color="#1E5288" roughness={0.38} metalness={0.32} />
        </mesh>
        <mesh position={[0, 2.78, 0]}>
          <boxGeometry args={[2.25, 0.22, 9.7]} />
          <meshStandardMaterial color="#F4EBDD" roughness={0.45} />
        </mesh>
        <mesh position={[0, 1.85, 0]}>
          <boxGeometry args={[2.24, 0.88, 8.4]} />
          <meshStandardMaterial
            color="#FFE29A"
            emissive="#E9A84B"
            emissiveIntensity={1.25}
          />
        </mesh>
        <mesh position={[0, 3.35, 0]} rotation={[0.45, 0, 0]}>
          <boxGeometry args={[0.9, 0.95, 0.08]} />
          <meshStandardMaterial color="#9CA3AF" metalness={0.85} />
        </mesh>
      </group>

      {/* 6 Clickable Bazaar Stalls with Physical 3D Tech Showcase Racks */}
      {MARKET_STALLS.map((stall, idx) => {
        const coord = MARKET_STALL_COORDS[stall.id];
        return (
          <group
            key={stall.id}
            position={[coord.x, 0, coord.z]}
            rotation={[0, coord.rotY, 0]}
            onClick={(e) => {
              e.stopPropagation();
              journeyStore.setVisitingStallId(stall.id);
            }}
            onPointerOver={() => {
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              document.body.style.cursor = "auto";
            }}
          >
            {/* Front Counter */}
            <mesh position={[0, 0.55, 0.5]}>
              <boxGeometry args={[4.4, 1.1, 1.0]} />
              <meshStandardMaterial color="#59221E" roughness={0.75} />
            </mesh>
            {/* Back Wall */}
            <mesh position={[0, 1.5, -0.75]}>
              <boxGeometry args={[4.5, 3.0, 0.18]} />
              <meshStandardMaterial color="#23181A" roughness={0.8} />
            </mesh>

            {/* 2-Tier Wooden & Brass Showcase Rack inside the Stall */}
            <group position={[0, 0, -0.35]}>
              {/* Rack Uprights */}
              {[-1.9, 0, 1.9].map((rx, rIdx) => (
                <mesh key={rIdx} position={[rx, 1.45, 0]}>
                  <boxGeometry args={[0.1, 2.3, 0.45]} />
                  <meshStandardMaterial color="#C6A36A" metalness={0.6} roughness={0.35} />
                </mesh>
              ))}
              {/* Lower & Upper Rack Shelves */}
              {[1.15, 2.05].map((sy, sIdx) => (
                <mesh key={sIdx} position={[0, sy, 0]}>
                  <boxGeometry args={[4.0, 0.08, 0.5]} />
                  <meshStandardMaterial color="#6D3E26" roughness={0.65} />
                </mesh>
              ))}

              {/* Physical 3D Tech Artifacts on Rack Shelves (Server Blades / AI Nodes / DB Cylinders) */}
              {[-1.35, -0.45, 0.45, 1.35].map((ax, aIdx) => (
                <group key={aIdx} position={[ax, 1.38, 0.04]}>
                  {idx % 3 === 0 ? (
                    <mesh>
                      <boxGeometry args={[0.42, 0.36, 0.28]} />
                      <meshStandardMaterial
                        color="#1C2938"
                        emissive={stall.accentHex}
                        emissiveIntensity={0.45}
                        metalness={0.6}
                      />
                    </mesh>
                  ) : idx % 3 === 1 ? (
                    <mesh>
                      <octahedronGeometry args={[0.2, 0]} />
                      <meshStandardMaterial
                        color="#F4EBDD"
                        emissive={stall.accentHex}
                        emissiveIntensity={0.85}
                        metalness={0.4}
                      />
                    </mesh>
                  ) : (
                    <mesh>
                      <cylinderGeometry args={[0.18, 0.18, 0.38, 12]} />
                      <meshStandardMaterial
                        color="#26384B"
                        emissive={stall.accentHex}
                        emissiveIntensity={0.55}
                        metalness={0.5}
                      />
                    </mesh>
                  )}
                </group>
              ))}

              {/* Backlit 3D Tech Rack Plaque Showing Verified Stack */}
              <mesh position={[0, 2.5, 0.05]}>
                <planeGeometry args={[3.7, 1.55]} />
                <meshBasicMaterial map={rackPlaqueTextures[idx]} />
              </mesh>
            </group>

            {/* Striped Festive Awning */}
            <mesh position={[0, 3.05, 0.4]} rotation={[0.25, 0, 0]}>
              <boxGeometry args={[4.9, 0.16, 2.8]} />
              <meshStandardMaterial color="#A52A2A" roughness={0.6} />
            </mesh>
            {[-2.15, 2.15].map((px, pIdx) => (
              <mesh key={pIdx} position={[px, 1.85, 0.9]}>
                <cylinderGeometry args={[0.07, 0.07, 2.5, 6]} />
                <meshStandardMaterial color="#C6A36A" metalness={0.5} roughness={0.4} />
              </mesh>
            ))}
            {/* Stall Header Signboard */}
            <mesh position={[0, 3.85, 0.2]}>
              <planeGeometry args={[4.3, 1.4]} />
              <meshBasicMaterial map={stallTextures[idx]} />
            </mesh>
            {/* Hanging Stall Bulb */}
            <mesh position={[0, 2.7, 1.0]}>
              <sphereGeometry args={[0.16, 8, 8]} />
              <meshStandardMaterial
                color="#FFE5A3"
                emissive="#E9A84B"
                emissiveIntensity={2.8}
              />
            </mesh>
          </group>
        );
      })}

      {/* Shopkeeper / Browser Figures at Stalls (Bengali Attire) */}
      <StylizedPerson position={[0.2, 0, -168]} rotationY={1.1} shirtColor="#FAF3E8" role="female" />
      <StylizedPerson position={[9.6, 0, -174]} rotationY={-1.4} shirtColor="#A52A2A" role="male" />
      <StylizedPerson position={[0.4, 0, -184]} rotationY={1.5} shirtColor="#E9A84B" role="female" />
      <StylizedPerson position={[9.8, 0, -190]} rotationY={-1.1} shirtColor="#C6A36A" role="male" />

      <HeritageLamp position={[-2.2, 0, -160]} />
      <HeritageLamp position={[11.4, 0, -176]} />
      <HeritageLamp position={[-2.2, 0, -194]} />

      {!isMobile && (
        <>
          <pointLight position={[4.5, 5.5, -174]} color="#E9A84B" intensity={12} distance={30} />
          <pointLight position={[4.5, 5.5, -198]} color="#FFAE52" intensity={12} distance={30} />
        </>
      )}
    </group>
  );
};
