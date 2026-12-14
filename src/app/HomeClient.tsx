'use client';

import React, { useState, useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Brain,
  Check,
  Cloud,
  Code2,
  Cpu,
  Database,
  Layers,
  Rocket,
  Server,
  Shield,
  Terminal,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

import {
  stats as defaultStats,
  services as defaultServices,
  testimonials,
} from "@/lib/data";
import { allTechs } from "@/components/ui/TechIcons";
import { useSiteContent } from "@/lib/site-store";

import Button from "@/components/ui/Button";
import SectionHeader from "@/components/ui/SectionHeader";
import AnimatedCounter from "@/components/ui/AnimatedCounter";
import { ShowcaseImage, PortraitAvatar } from "@/components/ui/EditorialMedia";
import CTABanner from "@/components/layout/CTABanner";
import HeroSection from "@/components/sections/HeroSection";
import DevelopmentServices from "@/components/sections/DevelopmentServices";
import ProductLinks from "@/components/sections/ProductLinks";
import { InfiniteSlider } from "@/components/motion-primitives";
import FaqList from "@/components/ui/FaqList";
import { HOME_FAQS } from "@/lib/seo";
import { getCaseStudySlug, getServicePillarHref } from "@/lib/seo-pillars";

const marqueeCompanies = [
  "TechCorp Systems",
  "InnovateLabs",
  "DataFlow Global",
  "CloudFirst",
  "NeuralPath",
  "ScaleUp Enterprise",
  "CyberForge",
  "QuantumEdge",
];

const SERVICE_ICON_MAP: Record<string, LucideIcon> = {
  code: Code2,
  brain: Brain,
  cloud: Cloud,
  database: Database,
  rocket: Rocket,
  server: Server,
  cpu: Cpu,
  shield: Shield,
  workflow: Workflow,
  terminal: Terminal,
  layers: Layers,
};

/** Maps CMS service icon keys to Lucide icons with a consistent architectural fallback. */
function getServiceIcon(iconName?: string): LucideIcon {
  if (!iconName) return Layers;
  return SERVICE_ICON_MAP[iconName.trim().toLowerCase()] ?? Layers;
}

type AutoAdvanceState = {
  index: number;
  hovered: boolean;
  focused: boolean;
  cadence: "auto" | "hold";
};

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(callback: () => void): () => void {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mq = window.matchMedia(REDUCED_MOTION_QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function useAutoAdvance(length: number, intervalMs = 3500, manualHoldMs = 8000) {
  const [state, setState] = useState<AutoAdvanceState>({
    index: 0,
    hovered: false,
    focused: false,
    cadence: "auto",
  });
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );

  const safeIndex = length > 0 ? Math.min(state.index, length - 1) : 0;
  const isUserPaused = state.hovered || state.focused || reducedMotion;

  useEffect(() => {
    if (length <= 1 || isUserPaused) return;
    const delay = state.cadence === "hold" ? manualHoldMs : intervalMs;
    const timerId = window.setTimeout(() => {
      setState((prev) => ({
        ...prev,
        index: (prev.index + 1) % length,
        cadence: "auto",
      }));
    }, delay);

    return () => window.clearTimeout(timerId);
  }, [length, isUserPaused, state.index, state.cadence, intervalMs, manualHoldMs]);

  const select = (nextIdx: number) => {
    setState((prev) => ({
      ...prev,
      index: nextIdx,
      cadence: "hold",
    }));
  };

  const containerProps = {
    onMouseEnter: () => setState((prev) => ({ ...prev, hovered: true })),
    onMouseLeave: () => setState((prev) => ({ ...prev, hovered: false })),
    onFocusCapture: () => setState((prev) => ({ ...prev, focused: true })),
    onBlurCapture: (e: React.FocusEvent<HTMLElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
        setState((prev) => ({ ...prev, focused: false }));
      }
    },
  };

  return {
    index: safeIndex,
    select,
    isAutoPlaying: length > 1 && !isUserPaused && state.cadence === "auto",
    intervalSeconds: intervalMs / 1000,
    containerProps,
  };
}

export default function HomePage() {
  const { content } = useSiteContent();

  const activeStats = content.stats ?? defaultStats.map((s, i) => ({ id: `s-${i}`, value: s.value, label: s.label }));

  const activeClients = content.clients ?? marqueeCompanies;

  const activeServices = (content.services ?? defaultServices).filter((s) => !("enabled" in s) || s.enabled !== false);

  const activeProjects = content.projects.filter((p) => p.featuredOnHome !== false);

  const activeTestimonials = content.testimonials ?? testimonials;

  const cta = content.ctaBanner;

  const marqueeSpeed = content.techStack?.marqueeSpeed || 45;
  const reverseSpeed = content.techStack?.reverseSpeed || 45;

  const workCarousel = useAutoAdvance(activeProjects.length, 3400, 8000);

  const isSingleService = activeServices.length === 1;
  const serviceGridColsClass = isSingleService
    ? "grid-cols-1 max-w-3xl"
    : activeServices.length === 2 || activeServices.length === 4
    ? "grid-cols-1 md:grid-cols-2"
    : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";

  const safeWorkIdx = workCarousel.index;
  const currentProject = activeProjects[safeWorkIdx];

  return (
    <div className="flex flex-col w-full bg-white text-slate-900 overflow-hidden">
      {/* 1. HERO */}
      <HeroSection />

      <DevelopmentServices />
      <ProductLinks />

      {/* 2. HOW WE WORK FACTS STRIP */}
      <section className="py-12 sm:py-16 border-b border-slate-200/70 bg-slate-50/40">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {activeStats.map((stat, idx) => (
              <AnimatedCounter
                key={stat.id || idx}
                value={stat.value}
                label={stat.label}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 3. CLIENT LIST MARQUEE */}
      <section className="py-14 bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <p className="text-sm font-medium text-slate-500 mb-6">
            Engineering partners across fintech, healthcare, and enterprise SaaS
          </p>

          <div className="relative w-full overflow-hidden">
            <div
              className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-white to-transparent z-10"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-white to-transparent z-10"
              aria-hidden="true"
            />

            <InfiniteSlider gap={36} speed={40} speedOnHover={15}>
              {activeClients.map((name, i) => (
                <div
                  key={`m-${i}`}
                  className="text-slate-700 font-display font-bold text-lg tracking-tight select-none whitespace-nowrap"
                >
                  {name}
                </div>
              ))}
            </InfiniteSlider>
          </div>
        </div>
      </section>

      {/* 4. SERVICES OVERVIEW (Details-first, scannable multi-column practice cards) */}
      <section id="services" className="py-16 sm:py-22 bg-slate-50/40 border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-slate-200">
            <SectionHeader
              align="left"
              title="Core Engineering Services"
              subtitle="Application engineering, internal AI systems, and cloud infrastructure—with deliverables and scope visible upfront."
              className="!mb-0"
            />
            <Link
              href="/services"
              className="group inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-slate-900 hover:text-blue-600 underline underline-offset-4 decoration-slate-300 hover:decoration-blue-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 rounded shrink-0 self-start sm:self-end"
            >
              <span>Compare all engineering services</span>
              <ArrowRight
                className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          {activeServices.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-base text-slate-600 leading-relaxed max-w-[60ch]">
                Explore our full engineering service catalog, engagement model, and technical deliverables on the services overview page.
              </p>
              <Link
                href="/services"
                className="group inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-slate-900 hover:text-blue-600 underline underline-offset-4 decoration-slate-300 hover:decoration-blue-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 rounded shrink-0"
              >
                <span>View services overview</span>
                <ArrowRight
                  className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          ) : (
            <div className={`mt-8 sm:mt-10 grid ${serviceGridColsClass} gap-6`}>
              {activeServices.map((service, idx) => {
                const ServiceIcon = getServiceIcon(service.icon);
                const capabilities = service.capabilities ?? [];
                const isTabletSpanCard =
                  activeServices.length > 1 &&
                  activeServices.length % 2 === 1 &&
                  idx === activeServices.length - 1;
                const capabilitiesGridClass = isSingleService
                  ? "grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5"
                  : isTabletSpanCard
                  ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-x-6 gap-y-2.5"
                  : "space-y-2.5";
                return (
                  <article
                    key={(service as { id?: string }).id || service.title || idx}
                    className={`group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-7 transition-colors duration-150 hover:border-slate-300 ${
                      isTabletSpanCard ? "md:col-span-2 lg:col-span-1" : ""
                    }`.trim()}
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-900 flex items-center justify-center transition-colors duration-150 group-hover:border-blue-200 group-hover:bg-blue-50/60 group-hover:text-blue-600">
                        <ServiceIcon className="w-5 h-5" aria-hidden="true" />
                      </div>

                      <h3 className="mt-5 font-display text-xl sm:text-[22px] font-bold tracking-tight text-slate-950 leading-snug">
                        {service.title}
                      </h3>

                      <p className="mt-2.5 text-sm sm:text-[15px] font-normal text-slate-600 leading-[1.6] [text-wrap:pretty]">
                        {service.description}
                      </p>

                      {capabilities.length > 0 && (
                        <div className="mt-6 pt-5 border-t border-slate-200/80">
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 mb-3">
                            Key deliverables
                          </p>
                          <ul className={capabilitiesGridClass}>
                            {capabilities.map((cap, cIdx) => (
                              <li
                                key={cIdx}
                                className="flex items-start gap-2.5 text-sm text-slate-700 leading-snug"
                              >
                                <Check
                                  className="w-4 h-4 text-blue-600 shrink-0 mt-0.5"
                                  aria-hidden="true"
                                />
                                <span>{cap}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100">
                      <Link
                        href={getServicePillarHref(service.title)}
                        className="group/link inline-flex items-center justify-between gap-2 w-full min-h-[44px] text-sm font-semibold text-slate-950 hover:text-blue-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 rounded"
                      >
                        <span className="underline underline-offset-4 decoration-slate-300 group-hover/link:decoration-blue-600 transition-colors">
                          Explore {service.title}
                        </span>
                        <ArrowRight
                          className="w-4 h-4 shrink-0 text-slate-500 group-hover/link:text-blue-600 group-hover/link:translate-x-0.5 transition-all"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 5. SELECTED WORK (Auto-cycling spotlight stage + contact-sheet selector strip) */}
      <section id="work" className="py-16 sm:py-22 bg-white border-b border-slate-200/70">
        <div
          className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12"
          {...workCarousel.containerProps}
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <SectionHeader
              align="left"
              title="Selected Engineering Work"
              subtitle="Switch through recent builds across document retrieval, finance, cloud streaming, and field operations."
              className="!mb-0"
            />
            <Button href="/work" variant="outline" size="md" className="shrink-0">
              See all case studies
            </Button>
          </div>

          {currentProject && (
            <div className="border-t border-slate-200 pt-8 sm:pt-10">
              <AnimatePresence mode="wait">
                <motion.article
                  key={safeWorkIdx}
                  role="tabpanel"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
                >
                  <div className="lg:col-span-7">
                    <ShowcaseImage
                      src={currentProject.image}
                      alt={`${currentProject.title} — ${currentProject.metrics}`}
                      ratio="16/10"
                    />
                  </div>

                  <div className="lg:col-span-5 space-y-4">
                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight">
                      {currentProject.title}
                    </h3>

                    <p className="text-base font-normal text-slate-600 leading-[1.6]">
                      {currentProject.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-slate-500">
                      <span>{currentProject.category.toUpperCase()}</span>
                      <span>{currentProject.tags.slice(0, 3).join(", ")}</span>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-200/80 text-sm">
                      <span className="font-medium text-slate-900">
                        {currentProject.metrics}
                      </span>
                      <Link
                        href={`/work/${getCaseStudySlug(currentProject)}`}
                        className="min-h-[44px] inline-flex items-center font-semibold text-slate-900 hover:text-blue-600 underline underline-offset-4 decoration-slate-300 hover:decoration-blue-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded shrink-0"
                      >
                        Read case study
                      </Link>
                    </div>
                  </div>
                </motion.article>
              </AnimatePresence>

              {/* Contact-sheet filmstrip selector */}
              {activeProjects.length > 1 && (
                <div
                  role="tablist"
                  aria-label="Selected engineering case studies"
                  className="mt-8 sm:mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6"
                >
                  {activeProjects.map((project, idx) => {
                    const isSelected = idx === safeWorkIdx;
                    return (
                      <button
                        key={(project as { id?: string }).id || idx}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => workCarousel.select(idx)}
                        className="text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md pb-2"
                      >
                        <div className="h-0.5 w-full mb-3 bg-slate-200 group-hover:bg-slate-400 transition-colors overflow-hidden">
                          {isSelected && (
                            workCarousel.isAutoPlaying ? (
                              <motion.div
                                key={`work-bar-${safeWorkIdx}`}
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: 1 }}
                                transition={{ duration: workCarousel.intervalSeconds, ease: "linear" }}
                                className="h-full w-full origin-left bg-slate-950"
                              />
                            ) : (
                              <div className="h-full w-full bg-slate-950" />
                            )
                          )}
                        </div>
                        <div className="flex flex-col sm:flex-row items-start gap-2.5 sm:gap-3">
                          <ShowcaseImage
                            src={project.image}
                            alt={`${project.title} engineering case study preview`}
                            ratio="16/10"
                            className="!rounded-md w-full sm:w-16 shrink-0"
                          />
                          <div className="min-w-0">
                            <span
                              className={`block text-xs sm:text-sm font-semibold leading-snug line-clamp-2 ${
                                isSelected
                                  ? "text-slate-950"
                                  : "text-slate-600 group-hover:text-slate-950"
                              }`}
                            >
                              {project.title}
                            </span>
                            <span className="mt-1 block text-[11px] text-slate-500 capitalize">
                              {project.category}
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 6. TECHNOLOGY STACK (Clean borderless icon stream) */}
      <section id="tech-stack" className="py-16 sm:py-20 bg-slate-50/40 border-b border-slate-200/70 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <SectionHeader
            align="left"
            title="Tools We Ship With"
            subtitle="Open-source runtimes, cloud primitives, and typed application frameworks chosen for long-term maintenance."
          />

          <div className="relative w-full overflow-hidden mt-8 py-2">
            <div
              className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-28 bg-gradient-to-r from-slate-50 to-transparent z-10"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-28 bg-gradient-to-l from-slate-50 to-transparent z-10"
              aria-hidden="true"
            />

            <div className="mb-4">
              <InfiniteSlider gap={44} speed={marqueeSpeed} speedOnHover={15} className="py-2">
                {allTechs.slice(0, 12).map((tech) => {
                  const Icon = tech.Icon;
                  return (
                    <div
                      key={`r1-${tech.name}`}
                      title={tech.name}
                      aria-label={tech.name}
                      className="flex flex-col items-center gap-2 text-slate-600 hover:text-slate-950 transition-colors cursor-default shrink-0"
                    >
                      <Icon className="w-8 h-8 sm:w-9 sm:h-9" />
                      <span className="text-xs font-medium">{tech.name}</span>
                    </div>
                  );
                })}
              </InfiniteSlider>
            </div>

            <div>
              <InfiniteSlider gap={44} speed={reverseSpeed} speedOnHover={15} reverse className="py-2">
                {allTechs.slice(12).map((tech) => {
                  const Icon = tech.Icon;
                  return (
                    <div
                      key={`r2-${tech.name}`}
                      title={tech.name}
                      aria-label={tech.name}
                      className="flex flex-col items-center gap-2 text-slate-600 hover:text-slate-950 transition-colors cursor-default shrink-0"
                    >
                      <Icon className="w-8 h-8 sm:w-9 sm:h-9" />
                      <span className="text-xs font-medium">{tech.name}</span>
                    </div>
                  );
                })}
              </InfiniteSlider>
            </div>
          </div>
        </div>
      </section>

      {/* 7. TESTIMONIALS (Asymmetric 5:7 split with client portraits) */}
      <section id="testimonials" className="py-16 sm:py-22 bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <SectionHeader
            align="left"
            title="Client Feedback"
            subtitle="Notes from engineering leaders we have worked alongside."
          />

          <div className="border-t border-slate-200 pt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {activeTestimonials[0] && (
              <blockquote className="lg:col-span-5 flex flex-col justify-between space-y-8">
                <p className="text-slate-950 font-display text-xl sm:text-2xl font-medium leading-[1.45] [text-wrap:pretty]">
                  &ldquo;{activeTestimonials[0].quote}&rdquo;
                </p>

                <footer className="flex items-center gap-3.5">
                  <PortraitAvatar
                    src={activeTestimonials[0].avatar}
                    name={activeTestimonials[0].author}
                    size="lg"
                  />
                  <div>
                    <div className="font-bold text-slate-950 text-sm">
                      {activeTestimonials[0].author}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {activeTestimonials[0].role}, {activeTestimonials[0].company}
                    </div>
                  </div>
                </footer>
              </blockquote>
            )}

            {activeTestimonials.length > 1 && (
              <div className="lg:col-span-7 divide-y divide-slate-200 border-t lg:border-t-0 lg:border-l border-slate-200 pt-8 lg:pt-0 lg:pl-12">
                {activeTestimonials.slice(1).map((test, idx) => (
                  <blockquote
                    key={(test as { id?: string }).id || idx}
                    className="py-8 first:pt-0 last:pb-0 space-y-5"
                  >
                    <p className="text-slate-800 text-base sm:text-[17px] font-normal leading-[1.6] [text-wrap:pretty]">
                      &ldquo;{test.quote}&rdquo;
                    </p>

                    <footer className="flex items-center gap-3">
                      <PortraitAvatar
                        src={test.avatar}
                        name={test.author}
                      />
                      <div>
                        <div className="font-bold text-slate-950 text-sm">
                          {test.author}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {test.role}, {test.company}
                        </div>
                      </div>
                    </footer>
                  </blockquote>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 8. FREQUENTLY ASKED QUESTIONS (AEO / Direct Answer Block) */}
      <section id="faq" className="py-16 sm:py-22 bg-slate-50/40 border-b border-slate-200/70">
        <div className="max-w-4xl mx-auto px-6 sm:px-8 lg:px-12">
          <SectionHeader
            align="left"
            title="Frequently Asked Questions"
            subtitle="Direct answers on code ownership, timelines, AI evaluation guardrails, and how our engineers work inside your team."
          />

          <div className="mt-10">
            <FaqList faqs={HOME_FAQS} surface="flat" defaultOpenFirst />
          </div>
        </div>
      </section>

      {/* 9. CTA BANNER */}
      <CTABanner
        title={cta?.title}
        subtitle={cta?.subtitle}
        buttonText={cta?.buttonText}
        buttonHref={cta?.buttonHref}
        secondaryCtaText={cta?.secondaryCtaText}
        secondaryCtaHref={cta?.secondaryCtaHref}
      />
    </div>
  );
}
