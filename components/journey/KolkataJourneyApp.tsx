"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { journeyStore, type JourneySnapshot } from "@/lib/journeyStore";
import { audioEngine } from "@/lib/audioEngine";
import { JourneyHUD } from "./JourneyHUD";
import { SceneOverlays } from "./SceneOverlays";
import { CaseStudyModal } from "./CaseStudyModal";
import { Fallback2DExperience } from "./Fallback2DExperience";

const KolkataExperienceCanvas = dynamic(
  () =>
    import("@/scenes/KolkataExperienceCanvas").then(
      (mod) => mod.KolkataExperienceCanvas
    ),
  { ssr: false }
);

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export const KolkataJourneyApp: React.FC = () => {
  const [snapshot, setSnapshot] = useState<JourneySnapshot>(() =>
    journeyStore.getSnapshot()
  );
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsub = journeyStore.subscribe(setSnapshot);

    const isMobile = window.innerWidth < 768;
    journeyStore.setIsMobile(isMobile);

    const webglOk = detectWebGL();
    journeyStore.setWebglSupported(webglOk);

    const handleResize = () => {
      journeyStore.setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      unsub();
      window.removeEventListener("resize", handleResize);
      audioEngine.dispose();
    };
  }, []);

  // Initialize Lenis + GSAP ScrollTrigger over the continuous scroll track
  useEffect(() => {
    if (snapshot.fallback2D) return;

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      duration: 1.35,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.6,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const trigger = ScrollTrigger.create({
      trigger: scrollContainerRef.current || document.documentElement,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        journeyStore.setTargetProgress(self.progress);
      },
    });

    journeyStore.registerScrollHandler((targetProgress, duration = 1.9) => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      lenis.scrollTo(targetProgress * maxScroll, {
        duration,
      });
    });

    return () => {
      trigger.kill();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [snapshot.fallback2D]);

  return (
    <main className="relative min-h-screen w-full bg-[#101820]">
      <JourneyHUD snapshot={snapshot} />

      {!snapshot.fallback2D ? (
        <>
          {/* Persistent Three.js Canvas */}
          <KolkataExperienceCanvas isMobile={snapshot.isMobile} />

          {/* Subtle Editorial Vignette Overlay */}
          <div className="film-vignette pointer-events-none fixed inset-0 z-10" />

          {/* Scene-Synchronized Portfolio Overlays */}
          <SceneOverlays snapshot={snapshot} />

          {/* Tall Scroll Track Driving the Continuous Kolkata Journey */}
          <div
            ref={scrollContainerRef}
            className="relative z-0 h-[920vh] w-full pointer-events-none"
            aria-hidden="true"
          />
        </>
      ) : (
        <Fallback2DExperience webglSupported={snapshot.webglSupported} />
      )}

      <CaseStudyModal projectId={snapshot.selectedProjectId} />
    </main>
  );
};
