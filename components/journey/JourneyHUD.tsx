"use client";

import React, { useState } from "react";
import {
  Volume2,
  VolumeX,
  Menu,
  X,
  RotateCcw,
  FileDown,
  Mail,
  Compass,
  Eye,
} from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/Icons";
import { JOURNEY_SCENES } from "@/data/journey";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { journeyStore, type JourneySnapshot } from "@/lib/journeyStore";
import { audioEngine } from "@/lib/audioEngine";

interface JourneyHUDProps {
  snapshot: JourneySnapshot;
}

export const JourneyHUD: React.FC<JourneyHUDProps> = ({ snapshot }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleToggleSound = async () => {
    const next = !snapshot.soundEnabled;
    const active = await audioEngine.setEnabled(next);
    journeyStore.setSoundEnabled(active);
  };

  const handleJump = (progress: number) => {
    setMenuOpen(false);
    journeyStore.scrollToProgress(progress, 2.0);
  };

  const pct = Math.round(snapshot.progress * 100);

  return (
    <>
      {/* Persistent Top Editorial Header */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between px-4 py-4 sm:px-8 sm:py-5">
        {/* Left: Personal Wordmark */}
        <button
          type="button"
          onClick={() => handleJump(0)}
          className="pointer-events-auto group flex items-baseline gap-2.5 text-left focus:outline-none"
          aria-label="Return to start of Kolkata journey"
        >
          <span className="font-serif text-2xl font-semibold tracking-cinematic text-[#F4EBDD] transition-colors group-hover:text-[#E9A84B] sm:text-3xl">
            ARKA<span className="text-[#E9A84B]">.</span>
          </span>
          <span className="hidden font-mono text-[10px] uppercase tracking-editorial text-[#C6A36A]/85 sm:inline-block">
            KOLKATA • SHARADOTSAV
          </span>
        </button>

        {/* Center: Active Scene Indicator */}
        <div className="pointer-events-auto hidden items-center gap-3 rounded-full border border-[#C6A36A]/25 bg-[#101820]/75 px-4 py-1.5 backdrop-blur-md md:flex">
          <span className="font-mono text-[11px] tracking-widest text-[#E9A84B]">
            {snapshot.activeScene.index} / 07
          </span>
          <span className="h-3 w-px bg-[#C6A36A]/30" />
          <span className="text-xs font-medium tracking-wider text-[#F4EBDD]">
            {snapshot.activeScene.locationLabel}
          </span>
          <span className="text-xs text-[#C6A36A]/80">
            • {snapshot.activeScene.bengaliTitle}
          </span>
        </div>

        {/* Right: Audio, Mode & Minimal Navigation */}
        <div className="pointer-events-auto flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={handleToggleSound}
            className="flex items-center gap-1.5 rounded-full border border-[#C6A36A]/30 bg-[#101820]/80 px-3 py-1.5 text-[11px] font-medium tracking-wider text-[#F4EBDD] backdrop-blur-md transition hover:border-[#E9A84B] hover:text-[#E9A84B]"
            aria-label={snapshot.soundEnabled ? "Mute ambient audio" : "Enable ambient audio"}
          >
            {snapshot.soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-[#E9A84B]" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-[#C6A36A]/75" />
            )}
            <span className="hidden sm:inline">
              {snapshot.soundEnabled ? "SOUND ON" : "SOUND OFF"}
            </span>
          </button>

          {snapshot.webglSupported && (
            <button
              type="button"
              onClick={() => journeyStore.setFallback2D(!snapshot.fallback2D)}
              className="hidden items-center gap-1.5 rounded-full border border-[#F4EBDD]/15 bg-[#101820]/75 px-3 py-1.5 text-[11px] font-medium tracking-wider text-[#F4EBDD]/80 backdrop-blur-md transition hover:border-[#C6A36A]/50 hover:text-[#F4EBDD] lg:flex"
              title="Switch between 3D film and accessible 2D editorial mode"
            >
              <Eye className="h-3.5 w-3.5 text-[#C6A36A]" />
              <span>{snapshot.fallback2D ? "3D FILM" : "2D MODE"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="flex items-center gap-1.5 rounded-full border border-[#C6A36A]/35 bg-[#101820]/85 px-3.5 py-1.5 text-[11px] font-medium tracking-widest text-[#F4EBDD] backdrop-blur-md transition hover:border-[#E9A84B] hover:text-[#E9A84B]"
            aria-label="Open journey navigation menu"
          >
            <Menu className="h-3.5 w-3.5" />
            <span>MENU</span>
          </button>
        </div>
      </header>

      {/* Right-Edge Vertical Journey Rail (Desktop) */}
      <aside
        className="pointer-events-auto fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-3.5 lg:flex"
        aria-label="Journey chapters"
      >
        {JOURNEY_SCENES.map((scene) => {
          const isActive = snapshot.activeScene.id === scene.id;
          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => handleJump(scene.anchorProgress)}
              className="group flex items-center gap-3 focus:outline-none"
              aria-label={`Jump to ${scene.locationLabel}`}
            >
              <span
                className={`font-mono text-[10px] uppercase tracking-widest transition-all ${
                  isActive
                    ? "translate-x-0 text-[#E9A84B] opacity-100"
                    : "translate-x-2 text-[#F4EBDD]/60 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                }`}
              >
                {scene.index} • {scene.title}
              </span>
              <span
                className={`block rounded-full transition-all ${
                  isActive
                    ? "h-3 w-3 bg-[#E9A84B] ring-4 ring-[#E9A84B]/25"
                    : "h-2 w-2 bg-[#F4EBDD]/35 group-hover:bg-[#C6A36A]"
                }`}
              />
            </button>
          );
        })}

        <div className="mt-2 font-mono text-[10px] tracking-widest text-[#C6A36A]/80">
          {pct}%
        </div>
      </aside>

      {/* Compact Mobile Bottom Progress Strip */}
      <div className="pointer-events-auto fixed inset-x-0 bottom-0 z-30 flex items-center justify-between border-t border-[#C6A36A]/20 bg-[#101820]/90 px-4 py-2 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {JOURNEY_SCENES.map((scene) => {
            const isActive = snapshot.activeScene.id === scene.id;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => handleJump(scene.anchorProgress)}
                className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-[10px] tracking-wider transition ${
                  isActive
                    ? "bg-[#E9A84B] font-semibold text-[#101820]"
                    : "border border-[#C6A36A]/25 text-[#F4EBDD]/70"
                }`}
              >
                {scene.index}
              </button>
            );
          })}
        </div>
        <span className="ml-2 shrink-0 font-mono text-[10px] text-[#C6A36A]">
          {pct}%
        </span>
      </div>

      {/* Top Hairline Progress Bar */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-[#F4EBDD]/10">
        <div
          className="h-full bg-gradient-to-r from-[#A52A2A] via-[#E9A84B] to-[#C6A36A] transition-[width] duration-150"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Slide-Over Editorial Navigation Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#080c11]/75 backdrop-blur-sm">
          <div className="flex h-full w-full max-w-md flex-col justify-between border-l border-[#C6A36A]/25 bg-[#101820] p-6 sm:p-8 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-editorial text-[#C6A36A]">
                    KOLKATA ROUTE MAP
                  </p>
                  <h2 className="font-serif text-2xl font-semibold text-[#F4EBDD]">
                    {PORTFOLIO_DATA.meta.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-full border border-[#C6A36A]/30 p-2 text-[#F4EBDD] transition hover:border-[#E9A84B] hover:text-[#E9A84B]"
                  aria-label="Close menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="gold-rule my-5" />

              <nav className="space-y-2" aria-label="Journey destinations">
                {JOURNEY_SCENES.map((scene) => {
                  const isActive = snapshot.activeScene.id === scene.id;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => handleJump(scene.anchorProgress)}
                      className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left transition ${
                        isActive
                          ? "border-[#E9A84B]/60 bg-[#E9A84B]/10 text-[#F4EBDD]"
                          : "border-[#F4EBDD]/10 bg-[#141e28]/60 text-[#F4EBDD]/80 hover:border-[#C6A36A]/40 hover:text-[#F4EBDD]"
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-[#E9A84B]">
                            {scene.index}
                          </span>
                          <span className="font-serif text-lg font-medium">
                            {scene.locationLabel}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#F4EBDD]/60">
                          {scene.title} • {scene.bengaliTitle}
                        </p>
                      </div>
                      <Compass className="h-4 w-4 text-[#C6A36A]/70" />
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="mt-8 space-y-4 border-t border-[#C6A36A]/20 pt-5">
              <div className="flex flex-wrap gap-2">
                <a
                  href={PORTFOLIO_DATA.meta.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#E9A84B] px-4 py-2 text-xs font-semibold tracking-wider text-[#101820] transition hover:bg-[#C6A36A]"
                >
                  <FileDown className="h-3.5 w-3.5" />
                  RESUME PDF
                </a>
                <button
                  type="button"
                  onClick={() => handleJump(0)}
                  className="inline-flex items-center gap-2 rounded-full border border-[#C6A36A]/40 px-4 py-2 text-xs font-medium tracking-wider text-[#F4EBDD] transition hover:border-[#E9A84B] hover:text-[#E9A84B]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  REPLAY JOURNEY
                </button>
              </div>

              <div className="flex items-center gap-4 text-xs text-[#F4EBDD]/75">
                <a
                  href={PORTFOLIO_DATA.meta.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#E9A84B]"
                >
                  <GithubIcon className="h-3.5 w-3.5" /> GitHub
                </a>
                <a
                  href={PORTFOLIO_DATA.meta.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#E9A84B]"
                >
                  <LinkedinIcon className="h-3.5 w-3.5" /> LinkedIn
                </a>
                <a
                  href={`mailto:${PORTFOLIO_DATA.meta.email}`}
                  className="inline-flex items-center gap-1.5 hover:text-[#E9A84B]"
                >
                  <Mail className="h-3.5 w-3.5" /> Email
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
