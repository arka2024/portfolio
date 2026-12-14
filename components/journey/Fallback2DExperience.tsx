"use client";

import React from "react";
import { ArrowRight, Mail, FileDown, Eye } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/Icons";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { EDEN_PILLARS, JOURNEY_SCENES, MARKET_STALLS } from "@/data/journey";
import { journeyStore } from "@/lib/journeyStore";

/**
 * Accessible editorial fallback when WebGL is unavailable or user toggles 2D Mode.
 * Preserves the exact 7-chapter Kolkata narrative and all verified portfolio links.
 */
export const Fallback2DExperience: React.FC<{ webglSupported: boolean }> = ({
  webglSupported,
}) => {
  return (
    <div className="min-h-screen bg-[#101820] px-4 pb-24 pt-24 text-[#F4EBDD] sm:px-8">
      <div className="mx-auto max-w-4xl space-y-12">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#C6A36A]/25 pb-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-editorial text-[#E9A84B]">
              SHUBHO KOLKATA • EDITORIAL EDITION
            </p>
            <h1 className="mt-2 font-serif text-4xl font-semibold sm:text-5xl">
              {PORTFOLIO_DATA.meta.name}
            </h1>
            <p className="mt-1 font-mono text-xs text-[#C6A36A]">
              Software Engineer | Backend Developer | AI/ML Engineer
            </p>
          </div>
          {webglSupported && (
            <button
              type="button"
              onClick={() => journeyStore.setFallback2D(false)}
              className="inline-flex items-center gap-2 rounded-full bg-[#E9A84B] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#101820]"
            >
              <Eye className="h-4 w-4" />
              Launch 3D Taxi Journey
            </button>
          )}
        </div>

        {/* Scene 01 & 02 */}
        <section className="editorial-panel rounded-2xl p-6">
          <span className="font-mono text-[10px] tracking-widest text-[#E9A84B]">
            01–02 • HOWRAH STATION &amp; HOWRAH BRIDGE
          </span>
          <h2 className="mt-2 font-serif text-3xl font-semibold">
            &ldquo;Every journey begins with curiosity. Mine begins with building technology.&rdquo;
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#F4EBDD]/80">
            {PORTFOLIO_DATA.meta.bio}
          </p>
          <p className="mt-3 font-mono text-xs text-[#C6A36A]">
            {PORTFOLIO_DATA.education.degree} — {PORTFOLIO_DATA.education.institution} (CGPA {PORTFOLIO_DATA.education.cgpa})
          </p>
        </section>

        {/* Scene 03 */}
        <section className="space-y-4">
          <h2 className="font-serif text-3xl font-semibold">
            03 • New Market Tech Stalls
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {MARKET_STALLS.map((stall) => (
              <div key={stall.id} className="editorial-panel rounded-xl p-4">
                <p className="font-mono text-[10px] text-[#E9A84B]">
                  {stall.stallNumber} • {stall.bengaliSign}
                </p>
                <h3 className="mt-1 font-serif text-xl font-semibold">
                  {stall.title}
                </h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {stall.skills.map((s) => (
                    <span
                      key={s}
                      className="rounded border border-[#C6A36A]/25 px-2 py-0.5 font-mono text-[11px]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Scene 04 */}
        <section className="space-y-4">
          <h2 className="font-serif text-3xl font-semibold">
            04 • Eden Gardens — Engineered to Perform
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {EDEN_PILLARS.map((pillar) => (
              <div key={pillar.id} className="editorial-panel rounded-xl p-4">
                <h3 className="font-serif text-xl font-semibold text-[#E9A84B]">
                  {pillar.title}
                </h3>
                <p className="mt-1 text-xs text-[#F4EBDD]/75">{pillar.summary}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {pillar.items.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-[#C6A36A]/30 px-2.5 py-0.5 font-mono text-[11px]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Scene 05 */}
        <section className="space-y-4">
          <h2 className="font-serif text-3xl font-semibold">
            05 • Maidan — Featured Projects
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {PORTFOLIO_DATA.projects.map((proj) => (
              <div key={proj.id} className="editorial-panel rounded-xl p-5">
                <h3 className="font-serif text-2xl font-semibold">{proj.title}</h3>
                <p className="mt-1 text-xs text-[#F4EBDD]/75">{proj.subtitle}</p>
                <button
                  type="button"
                  onClick={() => journeyStore.setSelectedProjectId(proj.id)}
                  className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs text-[#E9A84B]"
                >
                  Open Case Study <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Scene 06 */}
        <section className="space-y-4">
          <h2 className="font-serif text-3xl font-semibold">
            06 • Victoria Memorial — Experience &amp; Honors
          </h2>
          <div className="space-y-3">
            {PORTFOLIO_DATA.experiences.map((exp) => (
              <div key={exp.id} className="editorial-panel rounded-xl p-5">
                <h3 className="font-serif text-xl font-semibold">
                  {exp.company} — <span className="text-[#E9A84B]">{exp.role}</span>
                </h3>
                <p className="font-mono text-xs text-[#C6A36A]">{exp.period}</p>
                <ul className="mt-2 space-y-1 text-xs text-[#F4EBDD]/80">
                  {exp.bullets.map((b, i) => (
                    <li key={i}>• {b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Scene 07 */}
        <section className="editorial-panel rounded-2xl p-6 text-center">
          <p className="font-mono text-xs text-[#E9A84B]">
            {JOURNEY_SCENES[6].bengaliTitle}
          </p>
          <h2 className="mt-1 font-serif text-3xl font-semibold">
            EVERY JOURNEY LEADS TO A NEW BEGINNING.
          </h2>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <a
              href={PORTFOLIO_DATA.meta.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#C6A36A]/40 px-4 py-2 text-xs"
            >
              <GithubIcon className="h-3.5 w-3.5" /> GitHub
            </a>
            <a
              href={PORTFOLIO_DATA.meta.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#C6A36A]/40 px-4 py-2 text-xs"
            >
              <LinkedinIcon className="h-3.5 w-3.5" /> LinkedIn
            </a>
            <a
              href={`mailto:${PORTFOLIO_DATA.meta.email}`}
              className="inline-flex items-center gap-2 rounded-full border border-[#C6A36A]/40 px-4 py-2 text-xs"
            >
              <Mail className="h-3.5 w-3.5" /> Email
            </a>
            <a
              href={PORTFOLIO_DATA.meta.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#E9A84B] px-4 py-2 text-xs font-semibold text-[#101820]"
            >
              <FileDown className="h-3.5 w-3.5" /> Resume
            </a>
          </div>
        </section>
      </div>
    </div>
  );
};
