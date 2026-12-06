"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { HeritageLamp } from "./SharedProps";

/**
 * SCENE 02 — HOWRAH BRIDGE (RABINDRA SETU) & HOOGHLY RIVER (Peak Detail)
 * Iconic grey-steel cantilever bridge with tapered A-frame pylons, full Warren
 * triangulated upper/lower truss chords, overhead portal X-bracing, festive
 * Puja floodlit steel accents, pedestrian walkways, and shimmering Hooghly boats.
 */
export const Scene02HowrahBridge: React.FC<{ isMobile?: boolean }> = ({
  isMobile = false,
}) => {
  const boatARef = useRef<THREE.Group>(null);
  const boatBRef = useRef<THREE.Group>(null);

  const { trussBeams, overheadBraces, chordBulbs } = useMemo(() => {
    const items: { pos: [number, number, number]; len: number; rotX: number; thick: number }[] = [];
    const overhead: { pos: [number, number, number]; len: number; rotZ: number }[] = [];
    const bulbs: { pos: [number, number, number]; col: string }[] = [];

    const addBeam = (
      y1: number,
      z1: number,
      y2: number,
      z2: number,
      xOffset: number,
      thick = 0.38
    ) => {
      const dy = y2 - y1;
      const dz = z2 - z1;
      const len = Math.sqrt(dy * dy + dz * dz);
      const rotX = Math.atan2(dz, dy);
      items.push({
        pos: [xOffset, (y1 + y2) / 2, (z1 + z2) / 2],
        len,
        rotX,
        thick,
      });
    };

    const addOverheadX = (y: number, z: number) => {
      overhead.push({ pos: [0, y, z], len: 11.6, rotZ: Math.PI / 2 });
    };

    const sides = [-5.7, 5.7];
    const upperNodes: [number, number][] = [
      [3.8, -52],
      [9.4, -60],
      [15.2, -67],
      [23.5, -74],
      [17.5, -82],
      [14.2, -89],
      [13.4, -94],
      [14.2, -99],
      [17.5, -106],
      [23.5, -114],
      [15.2, -121],
      [9.4, -128],
      [3.8, -136],
    ];
    const lowerNodes: [number, number][] = [
      [1.8, -52],
      [2.8, -60],
      [3.9, -67],
      [5.0, -74],
      [5.3, -82],
      [5.5, -89],
      [5.6, -94],
      [5.5, -99],
      [5.3, -106],
      [5.0, -114],
      [3.9, -121],
      [2.8, -128],
      [1.8, -136],
    ];

    for (const sx of sides) {
      for (let i = 0; i < upperNodes.length - 1; i++) {
        const [uy1, uz1] = upperNodes[i];
        const [uy2, uz2] = upperNodes[i + 1];
        const [ly1, lz1] = lowerNodes[i];
        const [ly2, lz2] = lowerNodes[i + 1];

        addBeam(uy1, uz1, uy2, uz2, sx, 0.44);
        addBeam(ly1, lz1, ly2, lz2, sx, 0.4);
        addBeam(ly1, lz1, uy1, uz1, sx, 0.28);
        if (i % 2 === 0) {
          addBeam(ly1, lz1, uy2, uz2, sx, 0.24);
        } else {
          addBeam(uy1, uz1, ly2, lz2, sx, 0.24);
        }

        // Festive Durga Puja bridge illumination along upper curved truss chord
        bulbs.push({
          pos: [sx, uy1 + 0.35, uz1],
          col: i % 2 === 0 ? "#FFE29A" : "#38BDF8",
        });
        bulbs.push({
          pos: [sx, (uy1 + uy2) / 2 + 0.35, (uz1 + uz2) / 2],
          col: "#E9A84B",
        });
      }
      const lastU = upperNodes[upperNodes.length - 1];
      const lastL = lowerNodes[lowerNodes.length - 1];
      addBeam(lastL[0], lastL[1], lastU[0], lastU[1], sx, 0.3);
      bulbs.push({ pos: [sx, lastU[0] + 0.35, lastU[1]], col: "#FFE29A" });
    }

    for (let i = 1; i < upperNodes.length - 1; i++) {
      addOverheadX(upperNodes[i][0], upperNodes[i][1]);
    }

    return { trussBeams: items, overheadBraces: overhead, chordBulbs: bulbs };
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (boatARef.current) {
      boatARef.current.position.x = -20 + Math.sin(t * 0.14) * 5;
      boatARef.current.rotation.z = Math.sin(t * 1.4) * 0.03;
    }
    if (boatBRef.current) {
      boatBRef.current.position.x = 22 + Math.cos(t * 0.12) * 5;
      boatBRef.current.rotation.z = Math.cos(t * 1.2) * 0.03;
    }
  });

  const towerZ = [-74, -114];

  return (
    <group name="scene-02-howrah-bridge">
      {/* Shimmering Hooghly River Water */}
      <mesh position={[0, -4.8, -94]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[280, 128]} />
        <meshStandardMaterial
          color="#0B1B2A"
          roughness={0.11}
          metalness={0.88}
        />
      </mesh>

      {/* Illuminated Hooghly River Ferries & Country Boats */}
      <group ref={boatARef} position={[-20, -4.45, -88]}>
        <mesh>
          <boxGeometry args={[6.2, 0.9, 2.0]} />
          <meshStandardMaterial color="#3c2618" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.85, 0]}>
          <boxGeometry args={[3.4, 0.65, 1.4]} />
          <meshStandardMaterial color="#F4EBDD" roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.35, 0]}>
          <sphereGeometry args={[0.24, 8, 8]} />
          <meshStandardMaterial color="#FFE09A" emissive="#E9A84B" emissiveIntensity={2.8} />
        </mesh>
      </group>

      <group ref={boatBRef} position={[22, -4.5, -104]}>
        <mesh>
          <boxGeometry args={[4.6, 0.7, 1.6]} />
          <meshStandardMaterial color="#2D1D14" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.7, 0]}>
          <sphereGeometry args={[0.2, 8, 8]} />
          <meshStandardMaterial color="#FFE09A" emissive="#E9A84B" emissiveIntensity={2.5} />
        </mesh>
      </group>

      {/* Riverfront Ghats & Illuminated Ferry Jetties */}
      <mesh position={[0, -2.5, -48]}>
        <boxGeometry args={[240, 4.6, 16]} />
        <meshStandardMaterial color="#161C24" roughness={0.88} />
      </mesh>
      <mesh position={[0, -2.5, -140]}>
        <boxGeometry args={[240, 4.6, 16]} />
        <meshStandardMaterial color="#161C24" roughness={0.88} />
      </mesh>

      {/* Twin Monumental Riveted Steel Main Towers (92m scale proportion) */}
      {towerZ.map((tz, tIdx) => (
        <group key={tIdx} position={[0, 0, tz]}>
          {[-5.7, 5.7].map((tx, sIdx) => (
            <group key={sIdx} position={[tx, 0, 0]}>
              <mesh position={[0, 9.6, 0]}>
                <boxGeometry args={[1.05, 28.0, 1.4]} />
                <meshStandardMaterial color="#586473" metalness={0.78} roughness={0.32} />
              </mesh>
              {/* Festive Durga Puja Amber Tower Uplight */}
              <mesh position={[0, 23.8, 0]}>
                <boxGeometry args={[1.25, 0.45, 1.6]} />
                <meshStandardMaterial color="#FFE29A" emissive="#E9A84B" emissiveIntensity={2.0} />
              </mesh>
              {/* Concrete Caisson Pier Base in River */}
              <mesh position={[0, -2.6, 0]}>
                <boxGeometry args={[2.6, 6.8, 4.8]} />
                <meshStandardMaterial color="#252B34" roughness={0.85} />
              </mesh>
            </group>
          ))}
          {/* Upper Tower Portal Cross Girders */}
          {[14.5, 18.8, 22.8].map((gy, gIdx) => (
            <mesh key={gIdx} position={[0, gy, 0]}>
              <boxGeometry args={[12.4, 0.72, 0.9]} />
              <meshStandardMaterial color="#627080" metalness={0.78} roughness={0.32} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Full Warren Cantilever Steel Trusses */}
      {trussBeams.map((beam, idx) => (
        <mesh key={idx} position={beam.pos} rotation={[beam.rotX, 0, 0]}>
          <boxGeometry args={[beam.thick, beam.len, beam.thick]} />
          <meshStandardMaterial color="#677586" metalness={0.78} roughness={0.32} />
        </mesh>
      ))}

      {/* Festive Howrah Bridge Upper Chord Illumination Lights */}
      {chordBulbs.map((b, idx) => (
        <mesh key={idx} position={b.pos}>
          <sphereGeometry args={[0.24, 8, 8]} />
          <meshStandardMaterial color={b.col} emissive={b.col} emissiveIntensity={3.0} />
        </mesh>
      ))}

      {/* Shimmering Golden River Reflection Glow Bands Under Towers */}
      {towerZ.map((tz, i) => (
        <mesh key={i} position={[-12, -4.74, tz]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[28, 8]} />
          <meshBasicMaterial color="#E9A84B" transparent opacity={0.14} />
        </mesh>
      ))}

      {/* Overhead Portal Bracing */}
      {overheadBraces.map((br, idx) => (
        <mesh key={idx} position={br.pos} rotation={[0, 0, br.rotZ]}>
          <boxGeometry args={[0.32, br.len, 0.32]} />
          <meshStandardMaterial color="#687687" metalness={0.76} roughness={0.35} />
        </mesh>
      ))}

      {/* Bridge Pedestrian Walkways + Festive Golden Lighting along Deck */}
      {[-60, -70, -82, -94, -106, -118, -128].map((lz, idx) => {
        const yDeck = lz === -94 ? 5.35 : lz < -115 || lz > -72 ? 3.0 : 4.9;
        return (
          <React.Fragment key={idx}>
            <HeritageLamp position={[-5.1, yDeck, lz]} height={4.4} />
            <HeritageLamp position={[5.1, yDeck, lz]} height={4.4} />
          </React.Fragment>
        );
      })}

      {!isMobile && (
        <>
          <pointLight position={[0, 16, -74]} color="#E9A84B" intensity={18} distance={54} decay={1.5} />
          <pointLight position={[0, 16, -114]} color="#38BDF8" intensity={12} distance={54} decay={1.5} />
          <pointLight position={[0, 11, -94]} color="#C6A36A" intensity={14} distance={48} decay={1.5} />
        </>
      )}
    </group>
  );
};
