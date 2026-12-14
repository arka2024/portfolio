"use client";

import React, { useState, useEffect } from "react";
import {
  ArrowRight,
  ChevronDown,
  Mail,
  FileDown,
  RotateCcw,
  Award,
  Briefcase,
  Users,
  Cpu,
  Database,
  Server,
  Cloud,
  Sparkles,
  Send,
  CheckCircle2,
  AlertCircle,
  EyeOff,
  Eye,
  MapPin,
} from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/Icons";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { EDEN_PILLARS, MARKET_STALLS } from "@/data/journey";
import { journeyStore, type JourneySnapshot } from "@/lib/journeyStore";

interface SceneOverlaysProps {
  snapshot: JourneySnapshot;
}

export const SceneOverlays: React.FC<SceneOverlaysProps> = ({ snapshot }) => {
  const { activeScene, progress } = snapshot;
  const sceneId = activeScene.id;

  // Location-triggered stop check: text boxes only pop in when arriving at a landmark!
  const inStopWindow =
    progress >= activeScene.panelStart && progress <= activeScene.panelEnd;

  const [panelCollapsed, setPanelCollapsed] = useState(false);
  const [forceOpen, setForceOpen] = useState(false);

  // Reset manual toggles cleanly whenever scene changes
  useEffect(() => {
    setPanelCollapsed(false);
    setForceOpen(false);
  }, [sceneId]);

  const showCard = (inStopWindow || forceOpen) && !panelCollapsed;

  const activeStall =
    MARKET_STALLS.find((s) => s.id === snapshot.selectedStallId) ||
    MARKET_STALLS[0];
  const activePillar =
    EDEN_PILLARS.find((p) => p.id === snapshot.selectedPillarId) ||
    EDEN_PILLARS[0];

  const [projectGroup, setProjectGroup] = useState<"featured" | "more">("featured");
  const [milestoneTab, setMilestoneTab] = useState<
    "experience" | "leadership" | "honors"
  >("experience");
  const [showContactForm, setShowContactForm] = useState(false);

  const [formState, setFormState] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "sending" | "sent" | "error"
  >("idle");
  const [submitError, setSubmitError] = useState("");
  const [submitNote, setSubmitNote] = useState("");
  const [submitMailto, setSubmitMailto] = useState<string | null>(null);

  const handleStartJourney = () => {
    journeyStore.setStarted(true);
    journeyStore.scrollToProgress(0.20, 2.5);
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitStatus("sending");
    setSubmitError("");
    setSubmitNote("");
    setSubmitMailto(null);
    const mailtoUrl = `mailto:${encodeURIComponent(
      PORTFOLIO_DATA.meta.email
    )}?subject=${encodeURIComponent(`[Portfolio] ${formState.subject}`)}&body=${encodeURIComponent(
      `From: ${formState.name} (${formState.email})\n\n${formState.message}`
    )}`;

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formState),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitStatus("error");
        setSubmitError(data.error || "Unable to send message right now.");
        setSubmitMailto(mailtoUrl);
      } else {
        setSubmitStatus("sent");
        const savedLocally = data.mode !== "smtp" && data.mode !== "resend";
        setSubmitNote(
          savedLocally
            ? "Saved locally; it has not been emailed yet."
            : data.message || "Email delivered."
        );
        setSubmitMailto(
          savedLocally && typeof data.mailtoUrl === "string"
            ? data.mailtoUrl
            : savedLocally
              ? mailtoUrl
              : null
        );
        setFormState({ name: "", email: "", subject: "", message: "" });
      }
    } catch {
      setSubmitStatus("error");
      setSubmitError("Network error while sending message.");
      setSubmitMailto(mailtoUrl);
    }
  };

  const featuredOrder = ["mindgenome-ai", "brightpath", "cohabitai"];
  const featuredProjects = featuredOrder
    .map((id) => PORTFOLIO_DATA.projects.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  const additionalProjects = PORTFOLIO_DATA.projects.filter(
    (p) => !featuredOrder.includes(p.id)
  );

  // Helper pill rendered when traveling between stops or when user minimizes a card
  if (!showCard) {
    return (
      <div className="pointer-events-none fixed inset-x-0 bottom-14 z-20 flex justify-center px-4 sm:bottom-8">
        <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-[#C6A36A]/30 bg-[#101820]/70 px-4 py-2 backdrop-blur-md">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#E9A84B]" />
          <span className="text-xs font-medium tracking-wide text-[#F4EBDD]/90">
            {panelCollapsed ? activeScene.locationLabel : activeScene.transitHint}
          </span>
          <button
            type="button"
            onClick={() => {
              setPanelCollapsed(false);
              setForceOpen(true);
            }}
            className="inline-flex items-center gap-1 rounded-full border border-[#E9A84B]/40 bg-[#E9A84B]/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#E9A84B] transition hover:bg-[#E9A84B] hover:text-[#101820]"
          >
            <Eye className="h-3 w-3" />
            Details
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-end p-4 pb-16 pt-20 sm:p-6 sm:pb-14 sm:pt-20 lg:p-8 lg:pb-8 lg:pt-20">
      {/* ══════════════════════════════════════════════════════════════════
          SCENE 01 — HOWRAH RAILWAY STATION (Floating Hero Typography)
         ══════════════════════════════════════════════════════════════════ */}
      {sceneId === "howrah-station" && (
        <section
          aria-label="Scene 01: Howrah Railway Station"
          className="pointer-events-auto mx-auto mb-2 w-full max-w-3xl text-center sm:mb-4"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#E9A84B]">
            01 • HOWRAH RAILWAY STATION • হাওড়া জংশন
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold tracking-wider text-[#F4EBDD] drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)] sm:text-6xl">
            SHUBHO KOLKATA.
          </h1>
          <p className="mt-1.5 font-serif text-base italic tracking-wide text-[#F4EBDD]/95 drop-shadow sm:text-xl">
            AN IMMERSIVE JOURNEY THROUGH MY WORLD.
          </p>
          <p className="mt-2 font-mono text-[11px] uppercase tracking-widest text-[#C6A36A] sm:text-xs">
            Software Engineer &nbsp;|&nbsp; Backend Developer &nbsp;|&nbsp; AI/ML Engineer
          </p>

          <div className="mx-auto mt-3.5 inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full border border-[#C6A36A]/25 bg-[#101820]/68 px-4 py-1.5 text-[11px] text-[#F4EBDD]/90 backdrop-blur-md">
            <span className="font-semibold text-[#E9A84B]">
              {PORTFOLIO_DATA.meta.name}
            </span>
            <span className="text-[#C6A36A]/50">•</span>
            <span>Backend Development</span>
            <span className="text-[#C6A36A]/50">•</span>
            <span>AI &amp; Machine Learning</span>
            <span className="text-[#C6A36A]/50">•</span>
            <span>Generative AI &amp; LLM Systems</span>
          </div>

          <div className="mt-4 flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={handleStartJourney}
              className="group inline-flex items-center gap-2.5 rounded-full bg-[#E9A84B] px-6 py-3 text-xs font-bold uppercase tracking-[0.2em] text-[#101820] shadow-[0_0_30px_rgba(233,168,75,0.45)] transition hover:scale-[1.02] hover:bg-[#F4EBDD]"
            >
              <span>START THE JOURNEY</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-[#F4EBDD]/75">
              <ChevronDown className="h-3.5 w-3.5 animate-bounce text-[#E9A84B]" />
              Scroll continuously to board the Ambassador taxi
            </span>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          SCENE 02 — HOWRAH BRIDGE (Compact Left-Docked Card)
         ══════════════════════════════════════════════════════════════════ */}
      {sceneId === "howrah-bridge" && (
        <section
          aria-label="Scene 02: Howrah Bridge"
          className="pointer-events-auto editorial-panel max-h-[calc(100vh-8rem)] w-full max-w-md overflow-y-auto rounded-2xl p-4 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[10px] uppercase tracking-editorial text-[#E9A84B]">
              02 • HOWRAH BRIDGE • রবীন্দ্র সেতু
            </p>
            <button
              type="button"
              onClick={() => setPanelCollapsed(true)}
              className="inline-flex items-center gap-1 rounded-full border border-[#C6A36A]/25 px-2 py-0.5 font-mono text-[9px] uppercase text-[#C6A36A] hover:border-[#E9A84B] hover:text-[#E9A84B]"
              title="Minimize card to view full 3D bridge"
            >
              <EyeOff className="h-3 w-3" /> View 3D
            </button>
          </div>

          <h2 className="mt-1.5 font-serif text-xl font-semibold leading-snug text-[#F4EBDD] sm:text-2xl">
            &ldquo;Every journey begins with curiosity. Mine begins with building technology.&rdquo;
          </h2>

          <p className="mt-2 text-xs leading-relaxed text-[#F4EBDD]/80">
            {PORTFOLIO_DATA.meta.bio}
          </p>

          <div className="gold-rule my-3" />

          <div className="space-y-2">
            <div className="rounded-lg border border-[#C6A36A]/20 bg-[#101820]/65 p-2.5">
              <p className="font-mono text-[9px] uppercase tracking-wider text-[#C6A36A]">
                EDUCATION
              </p>
              <p className="mt-0.5 text-xs font-semibold text-[#F4EBDD]">
                {PORTFOLIO_DATA.education.degree}
              </p>
              <p className="text-[11px] text-[#E9A84B]">
                {PORTFOLIO_DATA.education.institution} • CGPA {PORTFOLIO_DATA.education.cgpa}
              </p>
            </div>

            <div className="rounded-lg border border-[#C6A36A]/20 bg-[#101820]/65 p-2.5">
              <p className="font-mono text-[9px] uppercase tracking-wider text-[#C6A36A]">
                ENGINEERING PHILOSOPHY
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-[#F4EBDD]/80">
                Fault-tolerant distributed backends, clean API contracts, and grounded AI systems with measurable evaluation.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          SCENE 03 — NEW MARKET & FESTIVE STREETS (Compact Left-Docked)
         ══════════════════════════════════════════════════════════════════ */}
      {sceneId === "new-market" && (
        <section
          aria-label="Scene 03: New Market & Central Kolkata"
          className="pointer-events-auto editorial-panel max-h-[calc(100vh-8rem)] w-full max-w-md overflow-y-auto rounded-2xl p-4 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[10px] uppercase tracking-editorial text-[#E9A84B]">
              03 • NEW MARKET • নিউ মার্কেট
            </p>
            <button
              type="button"
              onClick={() => setPanelCollapsed(true)}
              className="inline-flex items-center gap-1 rounded-full border border-[#C6A36A]/25 px-2 py-0.5 font-mono text-[9px] uppercase text-[#C6A36A] hover:border-[#E9A84B] hover:text-[#E9A84B]"
            >
              <EyeOff className="h-3 w-3" /> View 3D
            </button>
          </div>
          <h2 className="mt-1 font-serif text-xl font-semibold text-[#F4EBDD] sm:text-2xl">
            The Festive Tech Bazaar
          </h2>

          <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {MARKET_STALLS.map((stall) => {
              const selected = activeStall.id === stall.id;
              const isVisiting = snapshot.visitingStallId === stall.id;
              return (
                <button
                  key={stall.id}
                  type="button"
                  onClick={() => journeyStore.setVisitingStallId(stall.id)}
                  className={`rounded-lg border px-2.5 py-1.5 text-left transition ${
                    selected
                      ? "border-[#E9A84B] bg-[#E9A84B]/18 text-[#F4EBDD]"
                      : "border-[#F4EBDD]/12 bg-[#101820]/65 text-[#F4EBDD]/75 hover:border-[#C6A36A]/50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <p className="font-mono text-[8px] tracking-widest text-[#E9A84B]">
                      {stall.stallNumber}
                    </p>
                    {isVisiting && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#E9A84B]" />
                    )}
                  </div>
                  <p className="truncate text-[11px] font-semibold">{stall.title}</p>
                </button>
              );
            })}
          </div>

          <div className="mt-3 rounded-xl border border-[#C6A36A]/25 bg-[#0c131a]/78 p-3">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-serif text-lg font-semibold text-[#F4EBDD]">
                {activeStall.title}
              </span>
              <span className="text-[11px] text-[#E9A84B]">
                {activeStall.bengaliSign}
              </span>
            </div>
            <p className="text-[11px] text-[#F4EBDD]/65">{activeStall.subtitle}</p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {activeStall.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded border border-[#C6A36A]/30 bg-[#18222d] px-2 py-0.5 font-mono text-[10px] text-[#F4EBDD]"
                >
                  {skill}
                </span>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#C6A36A]/15 pt-2.5">
              <button
                type="button"
                onClick={() =>
                  journeyStore.setVisitingStallId(
                    snapshot.visitingStallId === activeStall.id
                      ? null
                      : activeStall.id
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-[#E9A84B] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#101820] transition hover:bg-[#F4EBDD]"
              >
                {snapshot.visitingStallId === activeStall.id
                  ? "Return to Taxi View"
                  : "Visit Stall Rack in 3D"}
              </button>
              <button
                type="button"
                onClick={() => {
                  const currIdx = MARKET_STALLS.findIndex(
                    (s) => s.id === activeStall.id
                  );
                  const next =
                    MARKET_STALLS[(currIdx + 1) % MARKET_STALLS.length];
                  journeyStore.setVisitingStallId(next.id);
                }}
                className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[#C6A36A] hover:text-[#E9A84B]"
              >
                Next Stall <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          SCENE 04 — EDEN GARDENS (Compact Left-Docked)
         ══════════════════════════════════════════════════════════════════ */}
      {sceneId === "eden-gardens" && (
        <section
          aria-label="Scene 04: Eden Gardens"
          className="pointer-events-auto editorial-panel max-h-[calc(100vh-8rem)] w-full max-w-md overflow-y-auto rounded-2xl p-4 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[10px] uppercase tracking-editorial text-[#E9A84B]">
              04 • EDEN GARDENS • ইডেন গার্ডেন্স
            </p>
            <button
              type="button"
              onClick={() => setPanelCollapsed(true)}
              className="inline-flex items-center gap-1 rounded-full border border-[#C6A36A]/25 px-2 py-0.5 font-mono text-[9px] uppercase text-[#C6A36A] hover:border-[#E9A84B] hover:text-[#E9A84B]"
            >
              <EyeOff className="h-3 w-3" /> View 3D
            </button>
          </div>
          <h2 className="mt-1 font-serif text-2xl font-semibold tracking-wide text-[#F4EBDD] sm:text-3xl">
            ENGINEERED TO PERFORM.
          </h2>

          <div className="mt-3 grid grid-cols-2 gap-1.5">
            {EDEN_PILLARS.map((pillar) => {
              const selected = activePillar.id === pillar.id;
              const Icon =
                pillar.id === "backend"
                  ? Server
                  : pillar.id === "databases"
                  ? Database
                  : pillar.id === "aiml"
                  ? Sparkles
                  : Cloud;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => journeyStore.setSelectedPillarId(pillar.id)}
                  className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition ${
                    selected
                      ? "border-[#E9A84B] bg-[#E9A84B]/18 text-[#F4EBDD]"
                      : "border-[#F4EBDD]/12 bg-[#101820]/65 text-[#F4EBDD]/75 hover:border-[#C6A36A]/50"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 text-[#E9A84B]" />
                  <span className="truncate text-[11px] font-semibold">
                    {pillar.title}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 rounded-xl border border-[#C6A36A]/25 bg-[#0c131a]/78 p-3">
            <p className="text-[11px] leading-relaxed text-[#F4EBDD]/80">
              {activePillar.summary}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {activePillar.items.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1 rounded-full border border-[#C6A36A]/30 bg-[#17212c] px-2.5 py-0.5 font-mono text-[10px] text-[#F4EBDD]"
                >
                  <Cpu className="h-2.5 w-2.5 text-[#E9A84B]" />
                  {item}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          SCENE 05 — MAIDAN (Sleek Bottom Showcase Leaving Sky & Dome Open)
         ══════════════════════════════════════════════════════════════════ */}
      {sceneId === "maidan" && (
        <section
          aria-label="Scene 05: Kolkata Maidan"
          className="pointer-events-auto editorial-panel max-h-[calc(100vh-9rem)] w-full max-w-4xl overflow-y-auto rounded-2xl p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-editorial text-[#E9A84B]">
                05 • KOLKATA MAIDAN • কলকাতা ময়দান
              </p>
              <h2 className="mt-0.5 font-serif text-2xl font-semibold text-[#F4EBDD] sm:text-3xl">
                IDEAS NEED SPACE TO GROW.
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex rounded-full border border-[#C6A36A]/30 bg-[#101820]/80 p-0.5">
                <button
                  type="button"
                  onClick={() => setProjectGroup("featured")}
                  className={`rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition ${
                    projectGroup === "featured"
                      ? "bg-[#E9A84B] font-semibold text-[#101820]"
                      : "text-[#F4EBDD]/75"
                  }`}
                >
                  Featured (03)
                </button>
                <button
                  type="button"
                  onClick={() => setProjectGroup("more")}
                  className={`rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition ${
                    projectGroup === "more"
                      ? "bg-[#E9A84B] font-semibold text-[#101820]"
                      : "text-[#F4EBDD]/75"
                  }`}
                >
                  More ({additionalProjects.length})
                </button>
              </div>
              <button
                type="button"
                onClick={() => setPanelCollapsed(true)}
                className="inline-flex items-center gap-1 rounded-full border border-[#C6A36A]/25 px-2.5 py-1 font-mono text-[9px] uppercase text-[#C6A36A] hover:border-[#E9A84B] hover:text-[#E9A84B]"
              >
                <EyeOff className="h-3 w-3" /> 3D
              </button>
            </div>
          </div>

          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {(projectGroup === "featured"
              ? featuredProjects
              : additionalProjects
            ).map((proj, idx) => (
              <article
                key={proj.id}
                className="flex flex-col justify-between rounded-xl border border-[#C6A36A]/25 bg-[#0c131a]/80 p-3.5 transition hover:border-[#E9A84B]/60"
              >
                <div>
                  <span className="font-mono text-[9px] uppercase tracking-widest text-[#E9A84B]">
                    {proj.projectNumber || `0${idx + 1}`} • {proj.categoryTag}
                  </span>
                  <h3 className="mt-1 font-serif text-lg font-semibold leading-snug text-[#F4EBDD]">
                    {proj.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#F4EBDD]/75">
                    {proj.subtitle}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {proj.stack.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="rounded border border-[#F4EBDD]/15 bg-[#16202a] px-1.5 py-0.5 font-mono text-[9px] text-[#F4EBDD]/85"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-[#C6A36A]/15 pt-2">
                  <button
                    type="button"
                    onClick={() => journeyStore.setSelectedProjectId(proj.id)}
                    className="inline-flex items-center gap-1 font-mono text-[10px] font-medium uppercase tracking-wider text-[#E9A84B] hover:text-[#F4EBDD]"
                  >
                    Case Study <ArrowRight className="h-3 w-3" />
                  </button>
                  {proj.githubUrl && (
                    <a
                      href={proj.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#F4EBDD]/65 transition hover:text-[#E9A84B]"
                      aria-label={`${proj.title} GitHub repository`}
                    >
                      <GithubIcon className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          SCENE 06 — VICTORIA MEMORIAL (Compact Left-Docked Leaving Marble Open)
         ══════════════════════════════════════════════════════════════════ */}
      {sceneId === "victoria-memorial" && (
        <section
          aria-label="Scene 06: Victoria Memorial"
          className="pointer-events-auto editorial-panel max-h-[calc(100vh-8rem)] w-full max-w-md overflow-y-auto rounded-2xl p-4 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[10px] uppercase tracking-editorial text-[#E9A84B]">
              06 • VICTORIA MEMORIAL • ভিক্টোরিয়া মেমোরিয়াল
            </p>
            <button
              type="button"
              onClick={() => setPanelCollapsed(true)}
              className="inline-flex items-center gap-1 rounded-full border border-[#C6A36A]/25 px-2 py-0.5 font-mono text-[9px] uppercase text-[#C6A36A] hover:border-[#E9A84B] hover:text-[#E9A84B]"
            >
              <EyeOff className="h-3 w-3" /> View 3D
            </button>
          </div>
          <h2 className="mt-1 font-serif text-xl font-semibold leading-snug text-[#F4EBDD] sm:text-2xl">
            BUILT THROUGH CURIOSITY. SHAPED BY EXPERIENCE.
          </h2>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {[
              { id: "experience", label: "Experience", icon: Briefcase },
              { id: "leadership", label: "Leadership", icon: Users },
              { id: "honors", label: "Awards", icon: Award },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() =>
                  setMilestoneTab(id as "experience" | "leadership" | "honors")
                }
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-medium transition ${
                  milestoneTab === id
                    ? "border-[#E9A84B] bg-[#E9A84B] text-[#101820]"
                    : "border-[#C6A36A]/30 bg-[#101820]/70 text-[#F4EBDD]/80 hover:border-[#E9A84B]/60"
                }`}
              >
                <Icon className="h-3 w-3" />
                {label}
              </button>
            ))}
          </div>

          <div className="mt-3 max-h-52 space-y-2.5 overflow-y-auto pr-1">
            {milestoneTab === "experience" &&
              PORTFOLIO_DATA.experiences.map((exp) => (
                <div
                  key={exp.id}
                  className="rounded-xl border border-[#C6A36A]/20 bg-[#0c131a]/80 p-3"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-1">
                    <h3 className="font-serif text-lg font-semibold text-[#F4EBDD]">
                      {exp.company} —{" "}
                      <span className="text-[#E9A84B]">{exp.role}</span>
                    </h3>
                    <span className="font-mono text-[9px] text-[#C6A36A]">
                      {exp.period}
                    </span>
                  </div>
                  {exp.client && (
                    <p className="font-mono text-[10px] text-[#F4EBDD]/65">
                      {exp.client}
                    </p>
                  )}
                  <ul className="mt-1.5 space-y-1 text-[11px] text-[#F4EBDD]/80">
                    {exp.bullets.slice(0, 2).map((b, i) => (
                      <li key={i} className="flex gap-1.5">
                        <span className="text-[#E9A84B]">•</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

            {milestoneTab === "leadership" &&
              PORTFOLIO_DATA.leadership.map((lead) => (
                <div
                  key={lead.organization}
                  className="rounded-xl border border-[#C6A36A]/20 bg-[#0c131a]/80 p-3"
                >
                  <h3 className="text-xs font-semibold text-[#F4EBDD]">
                    {lead.role}{" "}
                    <span className="text-[#E9A84B]">• {lead.organization}</span>
                  </h3>
                  <p className="mt-1 text-[11px] text-[#F4EBDD]/75">
                    {lead.bullets[0]}
                  </p>
                </div>
              ))}

            {milestoneTab === "honors" &&
              PORTFOLIO_DATA.achievements.map((ach) => (
                <div
                  key={ach.title}
                  className="rounded-xl border border-[#C6A36A]/20 bg-[#0c131a]/80 p-2.5"
                >
                  <span className="font-mono text-[9px] uppercase tracking-widest text-[#E9A84B]">
                    {ach.badge} • {ach.organization}
                  </span>
                  <p className="mt-0.5 text-xs font-semibold text-[#F4EBDD]">
                    {ach.title}
                  </p>
                  <p className="text-[11px] text-[#F4EBDD]/70">
                    {ach.description}
                  </p>
                </div>
              ))}
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          SCENE 07 — DURGA PUJA PANDAL (Compact Left-Docked Finale)
         ══════════════════════════════════════════════════════════════════ */}
      {sceneId === "durga-puja-pandal" && (
        <section
          aria-label="Scene 07: Durga Puja Pandal Finale"
          className="pointer-events-auto editorial-panel max-h-[calc(100vh-8rem)] w-full max-w-md overflow-y-auto rounded-2xl p-4 text-left sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[10px] uppercase tracking-editorial text-[#E9A84B]">
              07 • DURGA PUJA PANDAL • শারদোৎসব
            </p>
            <button
              type="button"
              onClick={() => setPanelCollapsed(true)}
              className="inline-flex items-center gap-1 rounded-full border border-[#C6A36A]/25 px-2 py-0.5 font-mono text-[9px] uppercase text-[#C6A36A] hover:border-[#E9A84B] hover:text-[#E9A84B]"
            >
              <EyeOff className="h-3 w-3" /> View 3D
            </button>
          </div>
          <h2 className="mt-1.5 font-serif text-2xl font-semibold leading-snug text-[#F4EBDD] sm:text-3xl">
            EVERY JOURNEY LEADS TO A NEW BEGINNING.
          </h2>
          <p className="mt-1 font-serif text-base italic text-[#C6A36A]">
            Let&apos;s build something meaningful together.
          </p>

          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <a
              href={PORTFOLIO_DATA.meta.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C6A36A]/35 bg-[#101820]/80 px-3 py-1.5 text-[11px] font-medium text-[#F4EBDD] transition hover:border-[#E9A84B] hover:text-[#E9A84B]"
            >
              <GithubIcon className="h-3.5 w-3.5" />
              GitHub
            </a>
            <a
              href={PORTFOLIO_DATA.meta.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C6A36A]/35 bg-[#101820]/80 px-3 py-1.5 text-[11px] font-medium text-[#F4EBDD] transition hover:border-[#E9A84B] hover:text-[#E9A84B]"
            >
              <LinkedinIcon className="h-3.5 w-3.5" />
              LinkedIn
            </a>
            <a
              href={`mailto:${PORTFOLIO_DATA.meta.email}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C6A36A]/35 bg-[#101820]/80 px-3 py-1.5 text-[11px] font-medium text-[#F4EBDD] transition hover:border-[#E9A84B] hover:text-[#E9A84B]"
            >
              <Mail className="h-3.5 w-3.5" />
              {PORTFOLIO_DATA.meta.email}
            </a>
            <a
              href={PORTFOLIO_DATA.meta.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C6A36A]/35 bg-[#101820]/80 px-3 py-1.5 text-[11px] font-medium text-[#F4EBDD] transition hover:border-[#E9A84B] hover:text-[#E9A84B]"
            >
              <FileDown className="h-3.5 w-3.5" />
              Resume
            </a>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowContactForm((v) => !v)}
              className="inline-flex items-center gap-2 rounded-full bg-[#E9A84B] px-5 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#101820] transition hover:bg-[#F4EBDD]"
            >
              <span>{showContactForm ? "HIDE FORM" : "LET'S CONNECT"}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowContactForm(false);
                journeyStore.scrollToProgress(0, 2.4);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F4EBDD]/25 px-4 py-2 text-[11px] font-medium uppercase tracking-wider text-[#F4EBDD] transition hover:border-[#E9A84B] hover:text-[#E9A84B]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              REPLAY JOURNEY
            </button>
          </div>

          {showContactForm && (
            <form
              onSubmit={handleContactSubmit}
              className="mt-4 space-y-2.5 border-t border-[#C6A36A]/20 pt-4 text-left"
            >
              <div className="grid gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  value={formState.name}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, name: e.target.value }))
                  }
                  className="rounded-lg border border-[#C6A36A]/25 bg-[#0b1117] px-3 py-1.5 text-xs text-[#F4EBDD] placeholder:text-[#F4EBDD]/40 focus:border-[#E9A84B] focus:outline-none"
                />
                <input
                  type="email"
                  required
                  placeholder="Your Email"
                  value={formState.email}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, email: e.target.value }))
                  }
                  className="rounded-lg border border-[#C6A36A]/25 bg-[#0b1117] px-3 py-1.5 text-xs text-[#F4EBDD] placeholder:text-[#F4EBDD]/40 focus:border-[#E9A84B] focus:outline-none"
                />
              </div>
              <input
                type="text"
                required
                placeholder="Subject"
                value={formState.subject}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, subject: e.target.value }))
                }
                className="w-full rounded-lg border border-[#C6A36A]/25 bg-[#0b1117] px-3 py-1.5 text-xs text-[#F4EBDD] placeholder:text-[#F4EBDD]/40 focus:border-[#E9A84B] focus:outline-none"
              />
              <textarea
                rows={2}
                required
                placeholder="Tell me about what we can build together..."
                value={formState.message}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, message: e.target.value }))
                }
                className="w-full rounded-lg border border-[#C6A36A]/25 bg-[#0b1117] px-3 py-1.5 text-xs text-[#F4EBDD] placeholder:text-[#F4EBDD]/40 focus:border-[#E9A84B] focus:outline-none"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="submit"
                  disabled={submitStatus === "sending"}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#A52A2A] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#F4EBDD] transition hover:bg-[#E9A84B] hover:text-[#101820] disabled:opacity-60"
                >
                  <Send className="h-3 w-3" />
                  {submitStatus === "sending" ? "Sending..." : "Send Dispatch"}
                </button>
                {submitStatus === "sent" && (
                  <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-400">
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {submitNote || "Dispatch delivered!"}
                    </span>
                    {submitMailto && (
                      <a
                        href={submitMailto}
                        className="rounded-full border border-emerald-400/40 px-2.5 py-0.5 font-mono text-[10px] text-emerald-200 transition hover:bg-emerald-400/15"
                      >
                        Open draft &amp; send
                      </a>
                    )}
                  </div>
                )}
                {submitStatus === "error" && (
                  <div className="flex flex-wrap items-center gap-2 text-xs text-amber-300">
                    <span className="inline-flex items-center gap-1">
                      <AlertCircle className="h-3.5 w-3.5" /> {submitError}
                    </span>
                    {submitMailto && (
                      <a
                        href={submitMailto}
                        className="rounded-full border border-amber-300/40 px-2.5 py-0.5 font-mono text-[10px] text-amber-200 transition hover:bg-amber-300/15"
                      >
                        Open draft &amp; send
                      </a>
                    )}
                  </div>
                )}
              </div>
            </form>
          )}
        </section>
      )}
    </div>
  );
};
