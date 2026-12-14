"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  TAXI_ROAD_CURVE,
  evaluateAtmosphere,
  evaluateCameraRail,
  getRoadPointAt,
  getTaxiSplineU,
  type AtmosphereTargets,
} from "@/lib/cameraRail";
import { journeyStore } from "@/lib/journeyStore";
import { disposeCachedTextures } from "@/lib/textures";
import { audioEngine } from "@/lib/audioEngine";
import { MARKET_STALL_COORDS } from "@/data/journey";
import { AmbassadorTaxi } from "./AmbassadorTaxi";
import {
  KolkataAmbientTraffic,
  KolkataCityBackdrop,
  KolkataInstancedCrowds,
  KolkataRoadRibbon,
  KolkataSideFootpaths,
  KolkataSkyDroneShow,
  KolkataSkyFireworks,
} from "./SharedProps";
import { Scene01HowrahStation } from "./Scene01HowrahStation";
import { Scene02HowrahBridge } from "./Scene02HowrahBridge";
import { Scene03NewMarket } from "./Scene03NewMarket";
import { Scene04EdenGardens } from "./Scene04EdenGardens";
import { Scene05Maidan } from "./Scene05Maidan";
import { Scene06VictoriaMemorial } from "./Scene06VictoriaMemorial";
import { Scene07DurgaPujaPandal } from "./Scene07DurgaPujaPandal";

const _taxiPos = new THREE.Vector3();
const _camPos = new THREE.Vector3();
const _camLook = new THREE.Vector3();
const _currentLook = new THREE.Vector3(0.5, 2.0, -4);

/**
 * Synchronizes camera rail, sky/fog atmosphere, and directional sunlight
 * smoothly at 60 FPS with zero React re-renders per frame.
 */
const JourneyDirector: React.FC<{ isMobile: boolean }> = ({ isMobile }) => {
  const { camera, scene } = useThree();
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const fogRef = useRef<THREE.Fog>(null);
  const bgRef = useRef<THREE.Color>(null);

  const atmosphereTarget = useRef<AtmosphereTargets>({
    skyColor: new THREE.Color("#111822"),
    fogColor: new THREE.Color("#161f2b"),
    fogNear: 24,
    fogFar: 135,
    ambientIntensity: 0.55,
    sunIntensity: 1.0,
    sunColor: new THREE.Color("#E9A84B"),
  });

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const prevP = journeyStore.progress;
    const dampFactor = 1 - Math.exp(-7.5 * dt);
    const nextP = THREE.MathUtils.lerp(prevP, journeyStore.targetProgress, dampFactor);
    const velocity = (nextP - prevP) / Math.max(dt, 0.001);

    journeyStore.tickProgress(nextP, velocity);
    audioEngine.updateByProgress(nextP);

    const u = getTaxiSplineU(nextP);
    getRoadPointAt(u, _taxiPos);

    const targetFov = evaluateCameraRail(nextP, _taxiPos, _camPos, _camLook);

    // If user is visiting a specific Bazaar stall in New Market, glide camera right to its 3D Showcase Rack!
    if (
      journeyStore.activeScene.id === "new-market" &&
      journeyStore.visitingStallId &&
      MARKET_STALL_COORDS[journeyStore.visitingStallId]
    ) {
      const stallCoord = MARKET_STALL_COORDS[journeyStore.visitingStallId];
      _camPos.set(stallCoord.x + stallCoord.camOffsetX, 2.15, stallCoord.z + 1.8);
      _camLook.set(stallCoord.x, 1.85, stallCoord.z);
    }

    const camDamp = 1 - Math.exp(-9.0 * dt);
    camera.position.lerp(_camPos, camDamp);
    _currentLook.lerp(_camLook, camDamp);
    camera.lookAt(_currentLook);

    if (camera instanceof THREE.PerspectiveCamera) {
      const nextFov = THREE.MathUtils.lerp(camera.fov, targetFov, camDamp);
      if (Math.abs(nextFov - camera.fov) > 0.05) {
        camera.fov = nextFov;
        camera.updateProjectionMatrix();
      }
    }

    evaluateAtmosphere(nextP, atmosphereTarget.current);
    const atmo = atmosphereTarget.current;

    if (bgRef.current) {
      bgRef.current.lerp(atmo.skyColor, 0.12);
    }
    if (fogRef.current) {
      fogRef.current.color.lerp(atmo.fogColor, 0.12);
      fogRef.current.near = THREE.MathUtils.lerp(fogRef.current.near, atmo.fogNear, 0.1);
      fogRef.current.far = THREE.MathUtils.lerp(fogRef.current.far, atmo.fogFar, 0.1);
    }
    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.lerp(
        ambientRef.current.intensity,
        atmo.ambientIntensity,
        0.12
      );
    }
    if (sunRef.current) {
      sunRef.current.intensity = THREE.MathUtils.lerp(
        sunRef.current.intensity,
        atmo.sunIntensity,
        0.12
      );
      sunRef.current.color.lerp(atmo.sunColor, 0.12);
      sunRef.current.position.set(
        camera.position.x + 18,
        28,
        camera.position.z + 12
      );
      sunRef.current.target.position.copy(_taxiPos);
      sunRef.current.target.updateMatrixWorld();
    }
    scene.background = bgRef.current;
  });

  return (
    <>
      <color ref={bgRef} attach="background" args={["#111822"]} />
      <fog ref={fogRef} attach="fog" args={["#161f2b", 24, 135]} />
      <ambientLight ref={ambientRef} intensity={0.72} color="#E6D8C7" />
      <hemisphereLight args={["#4D6B91", "#241D18", 0.78]} />
      <directionalLight
        ref={sunRef}
        position={[18, 28, 12]}
        intensity={1.15}
        color="#E9A84B"
        castShadow={!isMobile}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
      />
    </>
  );
};

export const KolkataExperienceCanvas: React.FC<{ isMobile: boolean }> = ({
  isMobile,
}) => {
  useEffect(() => {
    return () => {
      disposeCachedTextures();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-0 h-screen w-screen overflow-hidden">
      <Canvas
        shadows={!isMobile}
        dpr={isMobile ? [1, 1.35] : [1, 1.85]}
        camera={{ position: [6.6, 2.25, 22], fov: 48, near: 0.25, far: 260 }}
        gl={{
          antialias: !isMobile,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
        }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            journeyStore.setFallback2D(true);
          });
        }}
      >
        <JourneyDirector isMobile={isMobile} />
        <KolkataCityBackdrop isMobile={isMobile} />
        <KolkataSkyFireworks isMobile={isMobile} />
        <KolkataSkyDroneShow isMobile={isMobile} />
        <KolkataInstancedCrowds isMobile={isMobile} />
        <KolkataAmbientTraffic />
        <KolkataRoadRibbon />
        <KolkataSideFootpaths />
        <AmbassadorTaxi isMobile={isMobile} />
        <Scene01HowrahStation isMobile={isMobile} />
        <Scene02HowrahBridge isMobile={isMobile} />
        <Scene03NewMarket isMobile={isMobile} />
        <Scene04EdenGardens isMobile={isMobile} />
        <Scene05Maidan isMobile={isMobile} />
        <Scene06VictoriaMemorial isMobile={isMobile} />
        <Scene07DurgaPujaPandal isMobile={isMobile} />
      </Canvas>
    </div>
  );
};
