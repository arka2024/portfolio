"use client";

import React, { useMemo, useRef, useEffect } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { TAXI_ROAD_CURVE, getTaxiSplineU } from "@/lib/cameraRail";
import { journeyStore } from "@/lib/journeyStore";
import { createTaxiPlateTexture } from "@/lib/textures";

const _pos = new THREE.Vector3();
const _nextPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();

/**
 * Authentic Hindustan Ambassador Mark-4 Kolkata Yellow Taxi.
 * Features sculpted clamshell bonnet, chrome spear crease, rounded fender pods,
 * slatted grille with overriders, round headlamps + amber indicators,
 * classic black/blue-white belt trim, roof carrier with lit TAXI sign,
 * and spinning whitewall/chrome-hubcap wheels.
 */
export const AmbassadorTaxi: React.FC<{ isMobile?: boolean }> = ({
  isMobile = false,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const bodyBounceRef = useRef<THREE.Group>(null);
  const wheelRefs = useRef<(THREE.Group | null)[]>([]);
  const prevU = useRef(0);
  const wheelAngle = useRef(0);

  const plateTexture = useMemo(() => createTaxiPlateTexture(), []);

  const { bodyGeo, cabinGeo, fenderPodGeo } = useMemo(() => {
    // Classic rounded Ambassador lower shell
    const lowerShape = new THREE.Shape();
    lowerShape.moveTo(-2.18, 0.34);
    lowerShape.lineTo(-2.16, 0.72);
    lowerShape.quadraticCurveTo(-2.08, 0.96, -1.72, 1.0); // curvy boot
    lowerShape.lineTo(-1.06, 1.02);
    lowerShape.lineTo(-0.92, 1.08);
    lowerShape.lineTo(0.86, 1.08);
    lowerShape.quadraticCurveTo(1.38, 1.06, 1.88, 0.94); // clamshell bonnet curve
    lowerShape.quadraticCurveTo(2.16, 0.86, 2.18, 0.52); // rounded nose
    lowerShape.lineTo(2.14, 0.34);
    lowerShape.closePath();

    const body = new THREE.ExtrudeGeometry(lowerShape, {
      depth: 1.56,
      bevelEnabled: true,
      bevelThickness: 0.09,
      bevelSize: 0.06,
      bevelSegments: 4,
      curveSegments: 18,
    });
    body.center();
    body.rotateY(-Math.PI / 2);

    // Sculpted rounded greenhouse cabin
    const cabinShape = new THREE.Shape();
    cabinShape.moveTo(-1.1, 1.0);
    cabinShape.quadraticCurveTo(-0.94, 1.56, -0.5, 1.6);
    cabinShape.lineTo(0.46, 1.6);
    cabinShape.quadraticCurveTo(0.76, 1.55, 0.94, 1.0);
    cabinShape.closePath();

    const cabin = new THREE.ExtrudeGeometry(cabinShape, {
      depth: 1.32,
      bevelEnabled: true,
      bevelThickness: 0.07,
      bevelSize: 0.05,
      bevelSegments: 3,
      curveSegments: 14,
    });
    cabin.center();
    cabin.rotateY(-Math.PI / 2);

    // Rounded front fender/headlamp wing pod
    const pod = new THREE.CylinderGeometry(0.22, 0.25, 1.18, 14);
    pod.rotateX(Math.PI / 2);

    return { bodyGeo: body, cabinGeo: cabin, fenderPodGeo: pod };
  }, []);

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      cabinGeo.dispose();
      fenderPodGeo.dispose();
    };
  }, [bodyGeo, cabinGeo, fenderPodGeo]);

  useFrame((state, delta) => {
    if (!rootRef.current) return;
    const p = journeyStore.progress;
    const u = getTaxiSplineU(p);

    TAXI_ROAD_CURVE.getPointAt(u, _pos);
    const lookAheadU = Math.min(1, u + 0.008);
    if (lookAheadU > u) {
      TAXI_ROAD_CURVE.getPointAt(lookAheadU, _nextPos);
    } else {
      TAXI_ROAD_CURVE.getPointAt(Math.max(0, u - 0.008), _nextPos);
      _nextPos.subVectors(_pos, _nextPos).add(_pos);
    }

    rootRef.current.position.copy(_pos);
    // Group.lookAt aligns +Z toward target, whereas the taxi's headlamps/front face -Z.
    // Point +Z backward from _nextPos so -Z (headlamps & beam cones) face forward along the road.
    _lookTarget.copy(_pos).sub(_nextPos).add(_pos);
    rootRef.current.lookAt(_lookTarget);

    const du = u - prevU.current;
    prevU.current = u;
    const distanceMoved = du * 465;
    wheelAngle.current -= distanceMoved / 0.34;

    for (const w of wheelRefs.current) {
      if (w) {
        w.rotation.x = wheelAngle.current;
      }
    }

    if (bodyBounceRef.current) {
      const t = state.clock.elapsedTime;
      const speedFactor = Math.min(1, (Math.abs(du) / Math.max(0.001, delta)) * 0.2);
      const idleHum = Math.sin(t * 22) * 0.003;
      const roadBob = Math.sin(t * 7.5) * 0.018 * speedFactor;
      bodyBounceRef.current.position.y = idleHum + roadBob;
      bodyBounceRef.current.rotation.z = Math.sin(t * 4.2) * 0.01 * speedFactor;
      bodyBounceRef.current.rotation.x = -0.025 * speedFactor;
    }
  });

  const wheelPositions: [number, number, number][] = [
    [-0.84, 0.34, -1.34],
    [0.84, 0.34, -1.34],
    [-0.84, 0.34, 1.24],
    [0.84, 0.34, 1.24],
  ];

  return (
    <group ref={rootRef} name="yellow-ambassador-taxi">
      {/* Ground Contact Shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <planeGeometry args={[2.35, 5.0]} />
        <meshBasicMaterial color="#05070a" transparent opacity={0.62} depthWrite={false} />
      </mesh>

      <group ref={bodyBounceRef}>
        {/* Main Kolkata Taxi Yellow Body */}
        <mesh geometry={bodyGeo} position={[0, 0.72, 0]} castShadow={!isMobile} receiveShadow>
          <meshStandardMaterial color="#EEAC22" roughness={0.25} metalness={0.22} />
        </mesh>

        {/* Rounded Cabin Roof & Pillars */}
        <mesh geometry={cabinGeo} position={[0, 1.3, 0.14]} castShadow={!isMobile}>
          <meshStandardMaterial color="#F2B632" roughness={0.26} metalness={0.2} />
        </mesh>

        {/* Sculpted Front Fender Pods */}
        {[-0.68, 0.68].map((fx, idx) => (
          <mesh key={idx} geometry={fenderPodGeo} position={[fx, 0.78, -1.48]}>
            <meshStandardMaterial color="#EEAC22" roughness={0.25} metalness={0.22} />
          </mesh>
        ))}

        {/* Central Chrome Hood Spear / Clamshell Crease */}
        <mesh position={[0, 1.07, -1.42]} rotation={[0.08, 0, 0]}>
          <boxGeometry args={[0.06, 0.04, 1.15]} />
          <meshStandardMaterial color="#E5E9F0" metalness={0.92} roughness={0.16} />
        </mesh>

        {/* Kolkata Classic Black Beltline + Blue-White Metered Taxi Accent Strip */}
        <mesh position={[0, 0.88, 0.04]}>
          <boxGeometry args={[1.74, 0.075, 3.75]} />
          <meshStandardMaterial color="#14181f" roughness={0.45} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0.82, 0.04]}>
          <boxGeometry args={[1.75, 0.045, 2.35]} />
          <meshStandardMaterial color="#1D5D9B" roughness={0.38} />
        </mesh>

        {/* Chrome Door Handles & Side Trim */}
        {[-0.88, 0.88].map((sx, sIdx) =>
          [-0.22, 0.56].map((dz, dIdx) => (
            <mesh key={`${sIdx}-${dIdx}`} position={[sx, 0.96, dz]}>
              <boxGeometry args={[0.04, 0.035, 0.16]} />
              <meshStandardMaterial color="#E2E6EC" metalness={0.92} roughness={0.18} />
            </mesh>
          ))
        )}

        {/* Windscreens & Side Windows with Pillar Frames */}
        <mesh position={[0, 1.29, -0.76]} rotation={[0.48, 0, 0]}>
          <planeGeometry args={[1.26, 0.5]} />
          <meshStandardMaterial color="#162330" roughness={0.12} metalness={0.78} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 1.29, 0.98]} rotation={[-0.45, 0, 0]}>
          <planeGeometry args={[1.24, 0.46]} />
          <meshStandardMaterial color="#162330" roughness={0.12} metalness={0.78} side={THREE.DoubleSide} />
        </mesh>
        {[-0.74, 0.74].map((wx, idx) => (
          <group key={idx} position={[wx, 1.29, 0.12]}>
            <mesh>
              <boxGeometry args={[0.04, 0.38, 1.48]} />
              <meshStandardMaterial color="#15212c" roughness={0.12} metalness={0.78} />
            </mesh>
            {/* B-Pillar Divider */}
            <mesh position={[0, 0, 0.04]}>
              <boxGeometry args={[0.06, 0.42, 0.08]} />
              <meshStandardMaterial color="#EEAC22" roughness={0.3} />
            </mesh>
          </group>
        ))}

        {/* Chrome Roof Luggage Carrier + Illuminated TAXI Lightbox */}
        <group position={[0, 1.65, 0.12]}>
          <mesh position={[0, 0.04, 0]}>
            <boxGeometry args={[1.08, 0.035, 1.14]} />
            <meshStandardMaterial color="#d4d9e1" metalness={0.88} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.13, -0.36]}>
            <boxGeometry args={[0.52, 0.15, 0.18]} />
            <meshStandardMaterial
              color="#FFF0C2"
              emissive="#E9A84B"
              emissiveIntensity={1.8}
              roughness={0.25}
            />
          </mesh>
        </group>

        {/* Iconic Horizontal-Slat Chrome Grille */}
        <mesh position={[0, 0.65, -2.22]}>
          <boxGeometry args={[0.92, 0.32, 0.08]} />
          <meshStandardMaterial color="#DCE1E8" metalness={0.92} roughness={0.18} />
        </mesh>
        {[0.57, 0.65, 0.73].map((gy, idx) => (
          <mesh key={idx} position={[0, gy, -2.26]}>
            <boxGeometry args={[0.8, 0.025, 0.03]} />
            <meshStandardMaterial color="#202630" metalness={0.6} roughness={0.4} />
          </mesh>
        ))}

        {/* Chrome Front & Rear Bumpers with Overriders */}
        <mesh position={[0, 0.38, -2.28]}>
          <boxGeometry args={[1.7, 0.12, 0.14]} />
          <meshStandardMaterial color="#E0E5EC" metalness={0.94} roughness={0.16} />
        </mesh>
        {[-0.44, 0.44].map((ox, idx) => (
          <mesh key={idx} position={[ox, 0.42, -2.32]}>
            <boxGeometry args={[0.08, 0.2, 0.08]} />
            <meshStandardMaterial color="#E0E5EC" metalness={0.94} roughness={0.16} />
          </mesh>
        ))}
        <mesh position={[0, 0.38, 2.26]}>
          <boxGeometry args={[1.7, 0.12, 0.14]} />
          <meshStandardMaterial color="#E0E5EC" metalness={0.94} roughness={0.16} />
        </mesh>

        {/* Round Classic Chrome-Bezel Headlamps + Amber Turn Signals + Light Cones */}
        {[-0.64, 0.64].map((x, idx) => (
          <group key={idx} position={[x, 0.76, -2.14]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.15, 0.15, 0.1, 18]} />
              <meshStandardMaterial color="#E0E5EC" metalness={0.92} roughness={0.18} />
            </mesh>
            <mesh position={[0, 0, -0.05]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.12, 0.12, 0.03, 18]} />
              <meshStandardMaterial
                color="#FFF5D6"
                emissive="#FFE19C"
                emissiveIntensity={3.4}
                roughness={0.1}
              />
            </mesh>
            {/* Amber Parking/Indicator Lamp Below Headlamp */}
            <mesh position={[0, -0.19, -0.02]}>
              <boxGeometry args={[0.12, 0.055, 0.06]} />
              <meshStandardMaterial
                color="#FF9F1C"
                emissive="#FF8800"
                emissiveIntensity={1.6}
              />
            </mesh>
            {/* Subtle Headlight Beam Cone */}
            <mesh position={[0, -0.15, -3.2]} rotation={[Math.PI / 2 + 0.06, 0, 0]}>
              <coneGeometry args={[1.15, 6.2, 16, 1, true]} />
              <meshBasicMaterial
                color="#FFE29A"
                transparent
                opacity={0.09}
                depthWrite={false}
                side={THREE.DoubleSide}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          </group>
        ))}

        {!isMobile && (
          <pointLight
            position={[0, 0.9, -3.5]}
            color="#FFE099"
            intensity={5.0}
            distance={20}
            decay={1.8}
          />
        )}

        {/* Dual-Tone Rear Taillights */}
        {[-0.66, 0.66].map((x, idx) => (
          <group key={idx} position={[x, 0.72, 2.2]}>
            <mesh>
              <boxGeometry args={[0.14, 0.24, 0.06]} />
              <meshStandardMaterial
                color="#D92B2B"
                emissive="#FF3322"
                emissiveIntensity={2.2}
              />
            </mesh>
            <mesh position={[0, 0.1, 0.01]}>
              <boxGeometry args={[0.12, 0.06, 0.05]} />
              <meshStandardMaterial
                color="#FFAA2B"
                emissive="#FF9900"
                emissiveIntensity={1.5}
              />
            </mesh>
          </group>
        ))}

        {/* WB 02 License Plates */}
        <mesh position={[0, 0.44, -2.35]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[0.52, 0.15]} />
          <meshBasicMaterial map={plateTexture} />
        </mesh>
        <mesh position={[0, 0.5, 2.3]}>
          <planeGeometry args={[0.52, 0.15]} />
          <meshBasicMaterial map={plateTexture} />
        </mesh>

        {/* Wing Mirrors */}
        {[-0.92, 0.92].map((x, idx) => (
          <mesh key={idx} position={[x, 1.08, -0.78]}>
            <boxGeometry args={[0.13, 0.08, 0.06]} />
            <meshStandardMaterial color="#dce1e8" metalness={0.88} roughness={0.2} />
          </mesh>
        ))}
      </group>

      {/* 4 Detailed Whitewall + Chrome Hubcap Wheels */}
      {wheelPositions.map((pos, idx) => (
        <group
          key={idx}
          ref={(el) => {
            wheelRefs.current[idx] = el;
          }}
          position={pos}
        >
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow={!isMobile}>
            <cylinderGeometry args={[0.34, 0.34, 0.22, 20]} />
            <meshStandardMaterial color="#15181d" roughness={0.85} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.25, 0.25, 0.23, 18]} />
            <meshStandardMaterial color="#F4EBDD" roughness={0.5} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.15, 0.15, 0.24, 14]} />
            <meshStandardMaterial color="#e0e5ec" metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.25, 0.36, 0.04]} />
            <meshStandardMaterial color="#2a303b" metalness={0.7} roughness={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
