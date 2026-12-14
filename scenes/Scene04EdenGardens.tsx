"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import {
  createEdenGateBannerTexture,
  createKKRFlagTexture,
  createPlacardTexture,
  createSignboardTexture,
  createStadiumCrowdTexture,
  createStadiumTurfTexture,
} from "@/lib/textures";
import { HeritageLamp } from "./SharedProps";

const CricketPlayerFigure: React.FC<{
  jerseyColor?: string;
  pantsColor?: string;
  helmetColor?: string;
  hasBat?: boolean;
}> = ({
  jerseyColor = "#3A225D",
  pantsColor = "#2E1A47",
  helmetColor = "#FDB913",
  hasBat = false,
}) => (
  <group>
    <mesh position={[-0.07, 0.25, 0]}>
      <cylinderGeometry args={[0.055, 0.05, 0.5, 6]} />
      <meshStandardMaterial color={pantsColor} roughness={0.75} />
    </mesh>
    <mesh position={[0.07, 0.25, 0]}>
      <cylinderGeometry args={[0.055, 0.05, 0.5, 6]} />
      <meshStandardMaterial color={pantsColor} roughness={0.75} />
    </mesh>
    <mesh position={[0, 0.68, 0]}>
      <cylinderGeometry args={[0.14, 0.16, 0.44, 8]} />
      <meshStandardMaterial color={jerseyColor} roughness={0.65} />
    </mesh>
    <mesh position={[0, 1.0, 0]}>
      <sphereGeometry args={[0.1, 8, 8]} />
      <meshStandardMaterial color={helmetColor} roughness={0.5} />
    </mesh>
    {hasBat && (
      <mesh position={[0.16, 0.48, 0.14]} rotation={[0.45, 0, -0.2]}>
        <boxGeometry args={[0.09, 0.56, 0.04]} />
        <meshStandardMaterial color="#D9B382" roughness={0.6} />
      </mesh>
    )}
  </group>
);

/**
 * SCENE 04 — EDEN GARDENS: THE ENGINEERING PLAYGROUND
 * Live cricket match on the 22-yard pitch (animated bowler run-up, delivery,
 * striker bat swing, soaring SIX arc, umpire signal, and 9 fielders),
 * illuminated "DADA" gallery placards, KKR Grand Entrance facing the road,
 * lit fluttering KKR flags, and cheering outside stadium crowd.
 */
export const Scene04EdenGardens: React.FC<{ isMobile?: boolean }> = ({
  isMobile = false,
}) => {
  const bowlerRef = useRef<THREE.Group>(null);
  const bowlerArmRef = useRef<THREE.Mesh>(null);
  const strikerRef = useRef<THREE.Group>(null);
  const strikerBatRef = useRef<THREE.Group>(null);
  const nonStrikerRef = useRef<THREE.Group>(null);
  const umpireArmLeftRef = useRef<THREE.Mesh>(null);
  const umpireArmRightRef = useRef<THREE.Mesh>(null);
  const ballRef = useRef<THREE.Mesh>(null);
  const boundaryMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const placardRefs = useRef<(THREE.Group | null)[]>([]);
  const kkrFlagRefs = useRef<(THREE.Mesh | null)[]>([]);
  const outsideSignRefs = useRef<(THREE.Group | null)[]>([]);

  const turfTex = useMemo(() => createStadiumTurfTexture(), []);
  const crowdTex = useMemo(() => createStadiumCrowdTexture(), []);
  const kkrFlagTex = useMemo(() => createKKRFlagTexture(), []);
  const edenGateTex = useMemo(() => createEdenGateBannerTexture(), []);

  const edenSignTex = useMemo(
    () =>
      createSignboardTexture(
        "eden-clubhouse-live",
        "DADA • EDEN GARDENS",
        "KKR 189 / 3 (18.4) • TARGET 194",
        "#1E1136",
        "#FDB913",
        "#FAF3E8"
      ),
    []
  );

  const dadaPlacardTextures = useMemo(
    () => [
      createPlacardTexture("dada-main", "DADA", "PRINCE OF CALCUTTA", "#3A225D", "#FDB913", "#FAF3E8"),
      createPlacardTexture("dada-99", "DADA #99", "EDEN ROARS FOR YOU", "#8B1E1E", "#FFE29A", "#FDB913"),
      createPlacardTexture("dada-kkr", "DADA & KKR", "KORBO LORBO JEETBO", "#19102C", "#FDB913", "#A855F7"),
    ],
    []
  );

  const floodlightPositions = useMemo(
    () =>
      [
        [-58, -264],
        [-20, -264],
        [-58, -304],
        [-20, -304],
      ] as [number, number][],
    []
  );

  const canopyRibAngles = useMemo(
    () => Array.from({ length: 18 }, (_, i) => (i / 18) * Math.PI * 2),
    []
  );

  // Gallery DADA Placards distributed prominently around the spectator tiers
  const galleryPlacards = useMemo(() => {
    const arr: { angle: number; y: number; r: number; texIdx: number; phase: number }[] = [];
    const count = 14;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + 0.15;
      arr.push({
        angle,
        y: i % 2 === 0 ? 3.55 : 4.55,
        r: i % 2 === 0 ? 21.4 : 23.0,
        texIdx: i % 3,
        phase: i * 0.7,
      });
    }
    return arr;
  }, []);

  // 9 Fielders positioned across the lush Eden Gardens oval
  const fielderPositions = useMemo(
    () =>
      [
        [-4.2, -5.5], // Slip / Third man
        [-7.5, -1.5], // Point
        [-6.5, 4.8],  // Cover
        [-11.8, 7.2], // Deep Extra Cover
        [5.2, 5.4],   // Mid-wicket
        [12.5, 8.2],  // Deep Mid-wicket
        [7.6, -2.5],  // Square leg
        [11.4, -7.8], // Fine leg
        [-2.2, -12.4], // Long-on
      ] as [number, number][],
    []
  );

  // 6 Ceremonial Outside KKR Flagpoles framing the Grand Entrance & Stadium Perimeter
  const outerFlagPoles = useMemo(
    () =>
      [
        [-14.2, -265],
        [-14.2, -273],
        [-15.4, -278],
        [-15.4, -290],
        [-14.2, -295],
        [-14.2, -303],
      ] as [number, number][],
    []
  );

  // Placed at x = -39 so outer stadium canopy (-12.8) stays clear of the road (-11.4..-1.6)
  const centerX = -39;
  const centerZ = -284;

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const matchLoop = 5.4;
    const phase = (t % matchLoop) / matchLoop; // 0..1

    // 1. Live Cricket Match Action Cycle:
    //    0.00..0.34: Bowler runs in from -6.2 to -2.65
    //    0.34..0.52: Ball zips down pitch (-2.55 -> +2.45)
    //    0.52..0.86: Batsman smashes lofted SIX arc toward deep mid-wicket!
    //    0.86..1.00: Celebration + Umpire signals SIX!
    if (bowlerRef.current && bowlerArmRef.current) {
      if (phase < 0.34) {
        const u = phase / 0.34;
        bowlerRef.current.position.set(-0.35, Math.abs(Math.sin(u * Math.PI * 5)) * 0.08, THREE.MathUtils.lerp(-6.2, -2.65, u));
        bowlerArmRef.current.rotation.x = u > 0.78 ? -((u - 0.78) / 0.22) * Math.PI * 1.6 : Math.sin(u * 14) * 0.5;
      } else {
        bowlerRef.current.position.set(-0.35, 0, -2.65);
        bowlerArmRef.current.rotation.x = 0.2;
      }
    }

    if (strikerRef.current && strikerBatRef.current) {
      if (phase >= 0.46 && phase <= 0.64) {
        const swingU = (phase - 0.46) / 0.18;
        strikerBatRef.current.rotation.x = Math.sin(swingU * Math.PI) * 1.45;
        strikerRef.current.rotation.y = Math.sin(swingU * Math.PI) * 0.55;
      } else {
        strikerBatRef.current.rotation.x = 0.15;
        strikerRef.current.rotation.y = 0;
      }
    }

    if (nonStrikerRef.current) {
      const runU = phase > 0.52 && phase < 0.85 ? Math.sin(((phase - 0.52) / 0.33) * Math.PI) : 0;
      nonStrikerRef.current.position.set(0.45, 0, -2.3 + runU * 2.2);
    }

    if (ballRef.current) {
      if (phase < 0.34) {
        ballRef.current.visible = false;
      } else if (phase < 0.52) {
        ballRef.current.visible = true;
        const bu = (phase - 0.34) / 0.18;
        const bounceY = Math.abs(Math.sin(bu * Math.PI * 1.45)) * 0.55 + 0.16;
        ballRef.current.position.set(
          THREE.MathUtils.lerp(-0.2, 0.02, bu),
          bounceY,
          THREE.MathUtils.lerp(-2.5, 2.45, bu)
        );
      } else if (phase < 0.88) {
        ballRef.current.visible = true;
        const fu = (phase - 0.52) / 0.36;
        const arcY = 0.55 + Math.sin(fu * Math.PI) * 6.8;
        ballRef.current.position.set(
          THREE.MathUtils.lerp(0.02, 13.5, fu),
          arcY,
          THREE.MathUtils.lerp(2.45, 9.2, fu)
        );
      } else {
        ballRef.current.visible = false;
      }
    }

    // Umpire raises both arms cleanly for SIX!
    if (umpireArmLeftRef.current && umpireArmRightRef.current) {
      const raise = phase > 0.65 && phase < 0.96 ? Math.PI * 0.88 : 0.12;
      umpireArmLeftRef.current.rotation.z = raise;
      umpireArmRightRef.current.rotation.z = -raise;
    }

    // Boundary LED ring flashes golden on SIX impact
    if (boundaryMatRef.current) {
      const isSix = phase > 0.62 && phase < 0.95;
      boundaryMatRef.current.emissiveIntensity = isSix
        ? 1.15 + Math.sin(t * 16) * 0.45
        : 0.75;
    }

    // 2. Gallery "DADA" placards gently bobbing with stadium roar
    placardRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      const spec = galleryPlacards[idx];
      if (!spec) return;
      grp.position.y = spec.y + Math.sin(t * 3.4 + spec.phase) * 0.12;
    });

    // 3. Fluttering KKR Flags outside entrance
    kkrFlagRefs.current.forEach((flag, idx) => {
      if (!flag) return;
      flag.rotation.y = Math.sin(t * 3.6 + idx * 0.9) * 0.28 + 0.25;
      flag.rotation.z = Math.cos(t * 2.8 + idx) * 0.05;
    });

    // 4. Outside cheering crowd placards waving
    outsideSignRefs.current.forEach((sign, idx) => {
      if (!sign) return;
      sign.position.y = 1.95 + Math.abs(Math.sin(t * 4.2 + idx * 0.8)) * 0.18;
      sign.rotation.z = Math.sin(t * 4.5 + idx) * 0.16;
    });
  });

  return (
    <group name="scene-04-eden-gardens">
      {/* Stadium Plaza & KKR Promenade Ground (safely below road & footpaths) */}
      <mesh position={[-32, -0.15, -280]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[128, 100]} />
        <meshStandardMaterial color="#101820" roughness={0.6} metalness={0.25} />
      </mesh>
      {/* Illuminated Purple-Gold Forecourt Carpet Outside Grand Entrance */}
      <mesh position={[-14.8, -0.11, -284]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[7.4, 44]} />
        <meshStandardMaterial color="#211438" roughness={0.55} />
      </mesh>

      <group position={[centerX, 0, centerZ]}>
        {/* Striped Mowed Cricket Oval Turf */}
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[17.8, 48]} />
          <meshStandardMaterial map={turfTex} roughness={0.85} />
        </mesh>

        {/* Inner 30-Yard Circle & Boundary Rope */}
        <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[8.5, 8.7, 36]} />
          <meshBasicMaterial color="#F4EBDD" transparent opacity={0.5} />
        </mesh>
        <mesh position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[16.2, 16.55, 48]} />
          <meshBasicMaterial color="#E9A84B" />
        </mesh>

        {/* 22-Yard Pitch, Crease Lines & Illuminated ZING Stumps */}
        <mesh position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.5, 6.4]} />
          <meshStandardMaterial color="#C2A373" roughness={0.9} />
        </mesh>
        {[-2.6, 2.6].map((wz, i) => (
          <group key={i}>
            <mesh position={[0, 0.08, wz]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[1.9, 0.09]} />
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
            {/* Three LED Stumps */}
            {[-0.12, 0, 0.12].map((sx, sIdx) => (
              <mesh key={sIdx} position={[sx, 0.36, wz]}>
                <cylinderGeometry args={[0.02, 0.02, 0.56, 6]} />
                <meshStandardMaterial
                  color="#FFE29A"
                  emissive="#FF5A4E"
                  emissiveIntensity={2.2}
                />
              </mesh>
            ))}
          </group>
        ))}

        {/* ════════════════════════════════════════════════════════════════
            LIVE ANIMATED CRICKET MATCH ON THE PITCH
           ════════════════════════════════════════════════════════════════ */}
        {/* Animated Bowler (Running in & bowling) */}
        <group ref={bowlerRef} position={[-0.35, 0, -5.2]}>
          <CricketPlayerFigure jerseyColor="#3A225D" pantsColor="#2E1A47" helmetColor="#18181B" />
          <mesh ref={bowlerArmRef} position={[0.16, 0.85, 0]}>
            <boxGeometry args={[0.06, 0.36, 0.06]} />
            <meshStandardMaterial color="#3A225D" />
          </mesh>
        </group>

        {/* Striker Batsman (KKR Purple & Gold with animated Bat Swing) */}
        <group ref={strikerRef} position={[0, 0, 2.35]} rotation={[0, Math.PI, 0]}>
          <CricketPlayerFigure jerseyColor="#FDB913" pantsColor="#3A225D" helmetColor="#3A225D" />
          <group ref={strikerBatRef} position={[0.16, 0.65, 0.12]}>
            <mesh position={[0, -0.22, 0.08]} rotation={[0.3, 0, 0]}>
              <boxGeometry args={[0.11, 0.62, 0.045]} />
              <meshStandardMaterial color="#E6C28A" roughness={0.55} />
            </mesh>
          </group>
        </group>

        {/* Non-Striker Batsman */}
        <group ref={nonStrikerRef} position={[0.45, 0, -2.3]}>
          <CricketPlayerFigure jerseyColor="#FDB913" pantsColor="#3A225D" helmetColor="#3A225D" hasBat />
        </group>

        {/* Wicketkeeper Crouching behind Stumps */}
        <group position={[0, -0.1, 3.45]} rotation={[0.25, Math.PI, 0]}>
          <CricketPlayerFigure jerseyColor="#3A225D" pantsColor="#2E1A47" helmetColor="#FDB913" />
        </group>

        {/* Umpire at Bowler's End (Signalling SIX!) */}
        <group position={[0.68, 0, -3.5]}>
          <CricketPlayerFigure jerseyColor="#F4EBDD" pantsColor="#1E293B" helmetColor="#FAF3E8" />
          <mesh ref={umpireArmLeftRef} position={[-0.18, 0.82, 0]}>
            <boxGeometry args={[0.06, 0.38, 0.06]} />
            <meshStandardMaterial color="#F4EBDD" />
          </mesh>
          <mesh ref={umpireArmRightRef} position={[0.18, 0.82, 0]}>
            <boxGeometry args={[0.06, 0.38, 0.06]} />
            <meshStandardMaterial color="#F4EBDD" />
          </mesh>
        </group>

        {/* 9 Fielders Around the 30-Yard Circle & Deep Boundary */}
        {fielderPositions.map(([fx, fz], idx) => (
          <group
            key={idx}
            position={[fx, 0, fz]}
            rotation={[0, Math.atan2(-fx, -fz), 0]}
          >
            <CricketPlayerFigure
              jerseyColor={idx % 2 === 0 ? "#1D4ED8" : "#0F766E"}
              pantsColor="#1E293B"
              helmetColor="#18181B"
            />
          </group>
        ))}

        {/* Glowing Match Cricket Ball (Bowled -> Hit for SIX!) */}
        <mesh ref={ballRef} position={[0, 0.4, 0]}>
          <sphereGeometry args={[0.15, 10, 10]} />
          <meshStandardMaterial
            color="#FFFFFF"
            emissive="#FFE29A"
            emissiveIntensity={3.5}
          />
        </mesh>

        {/* Glowing LED Boundary Advertising Ring */}
        <mesh position={[0, 0.48, 0]}>
          <cylinderGeometry args={[17.8, 17.8, 0.85, 42, 1, true]} />
          <meshStandardMaterial
            ref={boundaryMatRef}
            color="#261347"
            emissive="#FDB913"
            emissiveIntensity={0.75}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Multi-Tiered Illuminated Spectator Bowl */}
        <mesh position={[0, 2.6, 0]}>
          <cylinderGeometry args={[24.4, 18.0, 4.8, 42, 1, true]} />
          <meshStandardMaterial
            map={crowdTex}
            emissiveMap={crowdTex}
            emissive="#FFE8B5"
            emissiveIntensity={0.48}
            roughness={0.75}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* "DADA" & "KORBO LORBO JEETBO" Illuminated Stadium Gallery Placards */}
        {galleryPlacards.map((pl, idx) => {
          const px = Math.cos(pl.angle) * pl.r;
          const pz = Math.sin(pl.angle) * pl.r;
          const lookY = Math.atan2(-px, -pz);
          return (
            <group
              key={idx}
              ref={(el) => {
                placardRefs.current[idx] = el;
              }}
              position={[px, pl.y, pz]}
              rotation={[-0.18, lookY, 0]}
            >
              <mesh>
                <planeGeometry args={[3.4, 1.5]} />
                <meshBasicMaterial
                  map={dadaPlacardTextures[pl.texIdx]}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
          );
        })}

        {/* Exterior Facade & KKR Purple-Gold Rim */}
        <mesh position={[0, 5.4, 0]}>
          <cylinderGeometry args={[26.2, 24.4, 2.6, 42, 1, true]} />
          <meshStandardMaterial
            color="#1D1630"
            roughness={0.48}
            metalness={0.32}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[0, 6.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[26.2, 0.24, 8, 48]} />
          <meshStandardMaterial
            color="#FDB913"
            emissive="#E9A84B"
            emissiveIntensity={1.55}
          />
        </mesh>

        {/* Cantilevered White Curved Canopy Roof + Radial Steel Trusses */}
        <mesh position={[0, 7.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[19.2, 26.6, 42]} />
          <meshStandardMaterial
            color="#F4EBDD"
            roughness={0.55}
            side={THREE.DoubleSide}
          />
        </mesh>
        {canopyRibAngles.map((ang, i) => (
          <mesh
            key={i}
            position={[Math.cos(ang) * 23, 6.95, Math.sin(ang) * 23]}
            rotation={[0, -ang, 0]}
          >
            <boxGeometry args={[7.4, 0.22, 0.24]} />
            <meshStandardMaterial color="#3A225D" roughness={0.5} />
          </mesh>
        ))}

        {/* B.C. Roy Clubhouse Pavilion & Live DADA / KKR Scoreboard */}
        <group position={[0, 4.5, -25.2]}>
          <mesh>
            <boxGeometry args={[13.2, 6.4, 3.2]} />
            <meshStandardMaterial color="#F4EBDD" roughness={0.6} />
          </mesh>
          <mesh position={[0, 1.4, 1.65]}>
            <planeGeometry args={[9.8, 2.9]} />
            <meshBasicMaterial map={edenSignTex} />
          </mesh>
        </group>
      </group>

      {/* ════════════════════════════════════════════════════════════════
          GRAND ROAD-FACING EDEN GARDENS ENTRANCE + KKR FLAGS & LIGHTING
         ════════════════════════════════════════════════════════════════ */}
      <group position={[-15.2, 0, -284]}>
        {/* Grand Entrance Stone & Illuminated Arch Pillars */}
        {[-6.2, 6.2].map((gz, idx) => (
          <group key={idx} position={[0, 0, gz]}>
            <mesh position={[0, 3.6, 0]}>
              <boxGeometry args={[1.6, 7.2, 1.6]} />
              <meshStandardMaterial color="#F4EBDD" roughness={0.55} />
            </mesh>
            <mesh position={[0, 7.5, 0]}>
              <boxGeometry args={[1.95, 0.6, 1.95]} />
              <meshStandardMaterial color="#3A225D" roughness={0.45} />
            </mesh>
            <mesh position={[0.85, 3.6, 0]}>
              <boxGeometry args={[0.12, 6.4, 0.32]} />
              <meshStandardMaterial
                color="#FDB913"
                emissive="#A855F7"
                emissiveIntensity={2.6}
              />
            </mesh>
            <mesh position={[0, 8.2, 0]}>
              <sphereGeometry args={[0.38, 10, 10]} />
              <meshStandardMaterial
                color="#FFE29A"
                emissive="#FDB913"
                emissiveIntensity={3.2}
              />
            </mesh>
          </group>
        ))}

        {/* Grand Arch Header Beam & KKR Illuminated Signboard */}
        <mesh position={[0, 6.7, 0]}>
          <boxGeometry args={[1.5, 2.1, 14.2]} />
          <meshStandardMaterial color="#2A124C" roughness={0.5} />
        </mesh>
        <mesh position={[0.8, 6.7, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[11.6, 1.85]} />
          <meshBasicMaterial map={edenGateTex} />
        </mesh>
        <mesh position={[0.82, 5.55, 0]}>
          <boxGeometry args={[0.12, 0.18, 13.8]} />
          <meshStandardMaterial
            color="#FDB913"
            emissive="#FDB913"
            emissiveIntensity={2.8}
          />
        </mesh>

        {/* Outside Cheering Fans Waving DADA & KKR Placards */}
        {[-11.5, -8.5, -3.5, 3.5, 8.5, 11.5].map((oz, idx) => (
          <group
            key={idx}
            ref={(el) => {
              outsideSignRefs.current[idx] = el;
            }}
            position={[2.4, 1.95, oz]}
            rotation={[0, Math.PI * 0.48, 0]}
          >
            <mesh>
              <planeGeometry args={[1.45, 0.72]} />
              <meshBasicMaterial
                map={dadaPlacardTextures[idx % 3]}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Tall Ceremonial Lit KKR Flags Outside Stadium Entrance & Road Edge */}
      {outerFlagPoles.map(([px, pz], idx) => (
        <group key={idx} position={[px, 0, pz]}>
          {/* Steel Mast */}
          <mesh position={[0, 4.8, 0]}>
            <cylinderGeometry args={[0.07, 0.12, 9.6, 8]} />
            <meshStandardMaterial color="#D1D5DB" metalness={0.8} roughness={0.25} />
          </mesh>
          {/* Gold Finial */}
          <mesh position={[0, 9.75, 0]}>
            <sphereGeometry args={[0.18, 8, 8]} />
            <meshStandardMaterial color="#FDB913" emissive="#FDB913" emissiveIntensity={2.4} />
          </mesh>
          {/* Animated Fluttering KKR Flag */}
          <mesh
            ref={(el) => {
              kkrFlagRefs.current[idx] = el;
            }}
            position={[1.35, 8.1, 0]}
          >
            <planeGeometry args={[2.7, 1.65]} />
            <meshBasicMaterial map={kkrFlagTex} side={THREE.DoubleSide} />
          </mesh>
          {/* Purple & Gold Flag Spotlight Ring */}
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.35, 0.45, 0.3, 10]} />
            <meshStandardMaterial
              color="#7C3AED"
              emissive="#A855F7"
              emissiveIntensity={2.8}
            />
          </mesh>
        </group>
      ))}

      {/* Four Towering Floodlight Pylons + Volumetric Cones */}
      {floodlightPositions.map(([fx, fz], idx) => {
        const dx = centerX - fx;
        const dz = centerZ - fz;
        const angleY = Math.atan2(dx, dz);
        return (
          <group key={idx} position={[fx, 0, fz]} rotation={[0, angleY, 0]}>
            <mesh position={[0, 12.5, 0]}>
              <cylinderGeometry args={[0.38, 0.78, 25, 8]} />
              <meshStandardMaterial color="#4B5563" metalness={0.82} roughness={0.28} />
            </mesh>
            <mesh position={[0, 25.0, 0.6]} rotation={[0.45, 0, 0]}>
              <boxGeometry args={[4.8, 2.4, 0.55]} />
              <meshStandardMaterial
                color="#FFFFFF"
                emissive="#FFF3D6"
                emissiveIntensity={3.5}
              />
            </mesh>
            <mesh position={[0, 14.0, 12.0]} rotation={[-1.08, 0, 0]}>
              <coneGeometry args={[10.0, 25, 16, 1, true]} />
              <meshBasicMaterial
                color="#FFF3D6"
                transparent
                opacity={0.06}
                depthWrite={false}
                side={THREE.DoubleSide}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          </group>
        );
      })}

      {/* Boulevard Lamps */}
      <HeritageLamp position={[-2.2, 0, -258]} />
      <HeritageLamp position={[-2.2, 0, -278]} />
      <HeritageLamp position={[-2.2, 0, -298]} />

      {!isMobile && (
        <>
          <pointLight
            position={[centerX, 19, centerZ]}
            color="#FFF3D6"
            intensity={24}
            distance={74}
            decay={1.35}
          />
          <pointLight
            position={[-13.5, 7.5, -284]}
            color="#C084FC"
            intensity={18}
            distance={36}
            decay={1.4}
          />
          <pointLight
            position={[-13.5, 5.2, -274]}
            color="#FDB913"
            intensity={14}
            distance={30}
            decay={1.4}
          />
        </>
      )}
    </group>
  );
};
