"use client";

import React from "react";
import { X, ExternalLink, Layers } from "lucide-react";
import { GithubIcon } from "@/components/Icons";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { journeyStore } from "@/lib/journeyStore";

interface CaseStudyModalProps {
  projectId: string | null;
}

export const CaseStudyModal: React.FC<CaseStudyModalProps> = ({ projectId }) => {
  if (!projectId) return null;

  const project = PORTFOLIO_DATA.projects.find((p) => p.id === projectId);
  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#080c11]/80 p-4 backdrop-blur-md"
      onClick={() => journeyStore.setSelectedProjectId(null)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
    >
      <div
        className="editorial-panel relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => journeyStore.setSelectedProjectId(null)}
          className="absolute right-5 top-5 rounded-full border border-[#C6A36A]/30 p-2 text-[#F4EBDD]/80 transition hover:border-[#E9A84B] hover:text-[#E9A84B]"
          aria-label="Close case study"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-wrap items-center gap-2 pr-10">
          {project.categoryTag && (
            <span className="rounded-full border border-[#C6A36A]/35 bg-[#C6A36A]/10 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-[#E9A84B]">
              {project.categoryTag}
            </span>
          )}
          {project.badge && (
            <span className="rounded-full border border-[#F4EBDD]/15 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#F4EBDD]/75">
              {project.badge}
            </span>
          )}
        </div>

        <h2
          id="case-study-title"
          className="mt-4 font-serif text-3xl font-semibold leading-tight text-[#F4EBDD] sm:text-4xl"
        >
          {project.title}
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-[#F4EBDD]/80 sm:text-base">
          {project.subtitle}
        </p>

        <div className="gold-rule my-6" />

        <div>
          <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#C6A36A]">
            <Layers className="h-3.5 w-3.5" />
            Architecture & Engineering Highlights
          </h3>
          <ul className="mt-3 space-y-3">
            {project.bullets.map((bullet, idx) => (
              <li
                key={idx}
                className="flex gap-3 text-sm leading-relaxed text-[#F4EBDD]/85"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E9A84B]" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6">
          <h3 className="font-mono text-xs uppercase tracking-widest text-[#C6A36A]">
            Verified Technology Stack
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {project.stack.map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-[#C6A36A]/25 bg-[#16202a] px-3 py-1 font-mono text-xs text-[#F4EBDD]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#C6A36A]/20 pt-5">
          {project.githubUrl ? (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#E9A84B] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#101820] transition hover:bg-[#C6A36A]"
            >
              <GithubIcon className="h-4 w-4" />
              View Repository
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : (
            <span className="font-mono text-xs text-[#C6A36A]/80">
              Enterprise NDA Case Study — Architecture Overview
            </span>
          )}

          <button
            type="button"
            onClick={() => journeyStore.setSelectedProjectId(null)}
            className="rounded-full border border-[#F4EBDD]/20 px-4 py-2 text-xs font-medium text-[#F4EBDD]/80 transition hover:border-[#C6A36A] hover:text-[#F4EBDD]"
          >
            Return to Maidan
          </button>
        </div>
      </div>
    </div>
  );
};
