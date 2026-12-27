'use client';

import React, { useId, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, RotateCw } from 'lucide-react';
import {
  PiCloudCheckDuotone as Cloud,
  PiCpuDuotone as BrainCircuit,
  PiDeviceMobileCameraDuotone as Smartphone,
  PiFolderOpenDuotone as FolderOpen,
  PiGlobeDuotone as Globe,
} from 'react-icons/pi';

import ProductLinks from '@/components/sections/ProductLinks';
import Button from '@/components/ui/Button';
import { ShowcaseImage } from '@/components/ui/EditorialMedia';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import TiltedCard, { TiltedCardLayer } from '@/components/ui/TiltedCard';
import CTABanner from '@/components/layout/CTABanner';
import { getCaseStudySlug } from '@/lib/seo-pillars';
import type { ProjectContent } from '@/lib/site-defaults';
import { DEFAULT_WORK_CARD, useSiteContent } from '@/lib/site-store';
import {
  ClipReveal,
  EASE_ARCHITECTURAL,
  KineticHeading,
} from '@/components/motion-primitives';

const filterTabs = ['All', 'AI', 'Web', 'Cloud', 'Mobile'] as const;
type FilterTab = (typeof filterTabs)[number];

const CATEGORY_META: Record<
  ProjectContent['category'],
  {
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  ai: { label: 'AI & Automation', Icon: BrainCircuit },
  web: { label: 'Web Systems', Icon: Globe },
  cloud: { label: 'Cloud & DevOps', Icon: Cloud },
  mobile: { label: 'Mobile & Offline Sync', Icon: Smartphone },
};

function splitHeadlineAccent(title: string): { lead: string; accent: string } {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length < 3) {
    return { lead: title.trim(), accent: '' };
  }
  return {
    lead: words.slice(0, -1).join(' '),
    accent: words.slice(-1).join(' '),
  };
}

function subscribePopstate(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('popstate', callback);
  return () => window.removeEventListener('popstate', callback);
}

function getClientSearch(): string {
  return typeof window !== 'undefined' ? window.location.search : '';
}

function getServerSearch(): string {
  return '';
}

export default function WorkPage() {
  const { content } = useSiteContent();
  const prefersReduced = Boolean(useReducedMotion());
  const filterGroupId = useId();
  const searchString = useSyncExternalStore(
    subscribePopstate,
    getClientSearch,
    getServerSearch
  );
  const [selectedFilter, setSelectedFilter] = useState<FilterTab | null>(null);
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});
  const workCard = content.workCard ?? DEFAULT_WORK_CARD;

  const toggleCardFlip = (cardKey: string) => {
    if (!workCard.flipOnClick) return;
    setFlippedCards((prev) => ({ ...prev, [cardKey]: !prev[cardKey] }));
  };

  const queryParam = new URLSearchParams(searchString)
    .get('category')
    ?.trim()
    .toLowerCase();
  const queryFilter = filterTabs.find((tab) => tab.toLowerCase() === queryParam);
  const activeFilter: FilterTab = selectedFilter ?? queryFilter ?? 'All';

  const workPage = content.workPage || {
    heroBadge: '',
    heroTitle: 'Selected engineering engagements',
    heroSubtitle:
      'Production web software, multi-cloud migrations, and internal AI search tools built alongside client engineering teams.',
  };

  const heroTitle = workPage.heroTitle?.trim() || 'Selected engineering engagements';
  const heroSubtitle =
    workPage.heroSubtitle?.trim() ||
    'Production web software, multi-cloud migrations, and internal AI search tools built alongside client engineering teams.';
  const heroBadge = workPage.heroBadge?.trim() || '';
  const { lead, accent } = splitHeadlineAccent(heroTitle);

  const projectList = content.projects;

  const filteredProjects = projectList.filter((project) => {
    if (activeFilter === 'All') return true;
    return project.category.toLowerCase() === activeFilter.toLowerCase();
  });

  const isSingleFeatured = filteredProjects.length === 1;
  const desktopGridColsClass = isSingleFeatured
    ? 'md:grid-cols-1'
    : filteredProjects.length === 2
      ? 'md:grid-cols-2'
      : 'md:grid-cols-2 xl:grid-cols-3';

  const heroHeading = (
    <h1 className="font-display text-4xl sm:text-5xl xl:text-[60px] font-semibold tracking-tight text-slate-950 leading-[1.06] [text-wrap:balance] max-w-4xl">
      {lead}
      {accent ? (
        <>
          {' '}
          <span className="text-[#2563EB]">{accent}</span>
        </>
      ) : null}
    </h1>
  );

  const heroSub = (
    <p className="mt-4 sm:mt-6 font-sans text-base sm:text-lg leading-relaxed text-slate-600 max-w-2xl [text-wrap:pretty]">
      {heroSubtitle}
    </p>
  );

  return (
    <div className="min-h-screen w-full bg-transparent text-slate-900 overflow-x-clip">
      {/* 1. FULL-WIDTH HERO */}
      <section className="pt-24 pb-10 sm:pt-32 sm:pb-16 lg:pt-36 lg:pb-20 border-b border-slate-200/70 bg-transparent">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          <Breadcrumbs
            items={[
              { name: 'Home', href: '/' },
              { name: 'Work' },
            ]}
            className="mb-6"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end">
            <div className="lg:col-span-8 min-w-0">
              {heroBadge && (
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" aria-hidden="true" />
                  <span>{heroBadge}</span>
                </div>
              )}

              {prefersReduced ? (
                heroHeading
              ) : (
                <ClipReveal immediate duration={0.6}>
                  {heroHeading}
                </ClipReveal>
              )}

              {prefersReduced ? (
                heroSub
              ) : (
                <ClipReveal immediate delay={0.08} duration={0.58}>
                  {heroSub}
                </ClipReveal>
              )}
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col lg:items-end justify-between gap-3">
              {projectList.length > 0 && (
                <p className="text-xs sm:text-sm font-mono text-slate-600">
                  {projectList.length} published case {projectList.length === 1 ? 'study' : 'studies'}
                </p>
              )}
              <Button href="/contact" variant="primary" size="lg" className="w-full sm:w-auto">
                Discuss your build
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. OBSIDIAN FILTERABLE PORTFOLIO & HORIZONTAL MOBILE RAIL */}
      <section
        aria-label="Filterable engineering case studies"
        className="relative py-10 sm:py-16 lg:py-24 bg-[#050814] text-white overflow-x-clip"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div
            className="absolute -top-24 left-1/2 -translate-x-1/2 w-[980px] max-w-[120vw] h-[460px] rounded-full opacity-85"
            style={{
              background:
                'radial-gradient(ellipse 68% 58% at 50% 42%, rgba(37, 99, 235, 0.2) 0%, rgba(56, 189, 248, 0.08) 44%, rgba(5, 8, 20, 0) 74%)',
            }}
          />
        </div>

        <div className="relative z-10 max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-6 sm:space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-white/10">
            <div className="space-y-2">
              <KineticHeading
                text="Production Systems & Outcomes"
                highlight="Outcomes"
                tone="dark"
                as="h2"
                className="font-display text-2xl sm:text-3xl lg:text-[40px] font-medium tracking-tight text-white leading-[1.12]"
              />
              <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed [text-wrap:pretty]">
                Filter shipped platforms, AI retrieval pipelines, and multi-cloud migrations by engineering domain.
              </p>
            </div>

            {/* Horizontally scrollable category filter tabs */}
            <div className="w-full lg:w-auto overflow-x-auto pb-1 lg:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <div
                role="tablist"
                aria-label="Filter case studies by category"
                className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] p-1 border border-white/12 whitespace-nowrap"
              >
                {filterTabs.map((tab) => {
                  const isActive = activeFilter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedFilter(tab)}
                      className={`relative px-4 sm:px-5 py-2 min-h-[44px] rounded-full text-xs sm:text-sm font-semibold transition-colors duration-200 cursor-pointer shrink-0 [touch-action:manipulation] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050814] ${
                        isActive ? 'text-white' : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId={
                            prefersReduced
                              ? undefined
                              : `work-portfolio-filter-${filterGroupId}`
                          }
                          transition={{
                            duration: prefersReduced ? 0 : 0.25,
                            ease: EASE_ARCHITECTURAL,
                          }}
                          aria-hidden="true"
                          className="absolute inset-0 rounded-full bg-[#2563EB]"
                        />
                      )}
                      <span className="relative z-10">{tab}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="rounded-[24px] border border-white/12 bg-white/[0.04] p-8 sm:p-12 space-y-4">
              <div className="w-11 h-11 rounded-xl bg-white/10 text-blue-300 flex items-center justify-center">
                <FolderOpen className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-medium text-white">
                No case studies under {activeFilter}
              </h3>
              <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-[1.6]">
                Reset the category filter to browse all engagements or get in touch about your project.
              </p>
              <div className="pt-2">
                <Button
                  variant="inverted"
                  size="md"
                  onClick={() => setSelectedFilter('All')}
                >
                  Show all projects
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="md:hidden flex items-center justify-between text-xs font-mono tracking-[0.01em] text-slate-200 -mb-2">
                <span className="inline-flex items-center gap-1.5">
                  <span>Swipe case studies</span>
                  <ArrowRight className="w-3.5 h-3.5 text-blue-400" aria-hidden="true" />
                </span>
                <span>
                  {filteredProjects.length} {filteredProjects.length === 1 ? 'project' : 'projects'}
                </span>
              </div>

              <motion.div
                layout={!prefersReduced}
                className={`flex md:grid overflow-x-auto md:overflow-visible snap-x md:snap-none snap-mandatory scroll-px-6 sm:scroll-px-10 ${desktopGridColsClass} gap-4 md:gap-6 lg:gap-7 -mx-6 px-6 sm:-mx-10 sm:px-10 md:mx-0 md:px-0 pb-2 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {filteredProjects.map((project, idx) => {
                    const slug = getCaseStudySlug(project);
                    const href = `/work/${slug}`;
                    const cardKey = (project as { id?: string }).id || slug || project.title;
                    const meta = CATEGORY_META[project.category] ?? CATEGORY_META.web;
                    const CategoryIcon = meta.Icon;
                    const isCardFlipped = workCard.flipOnClick && Boolean(flippedCards[cardKey]);

                    const overlayContent = (
                      <div className="p-5 flex items-start justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/85 text-white border border-white/20 backdrop-blur-md shadow-md text-xs font-semibold">
                          <CategoryIcon className="w-3.5 h-3.5 shrink-0 text-blue-300" aria-hidden="true" />
                          <span>{meta.label}</span>
                        </span>

                        {workCard.flipOnClick && (
                          <button
                            type="button"
                            data-no-flip
                            tabIndex={isCardFlipped ? -1 : undefined}
                            onClick={() => toggleCardFlip(cardKey)}
                            aria-label={`Flip ${project.title} card to inspect outcome and stack`}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/85 hover:bg-[#2563EB] text-white border border-white/20 backdrop-blur-md shadow-md text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                          >
                            <RotateCw className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span>Flip</span>
                          </button>
                        )}
                      </div>
                    );

                    const backContent = (
                      <div
                        className="h-full w-full bg-[#0A1020] text-white border border-white/15 p-5 sm:p-6 flex flex-col justify-between gap-4 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                        style={{ borderRadius: workCard.radius }}
                      >
                        <div className="space-y-3.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-400/25 text-xs font-semibold text-blue-300">
                              <CategoryIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>{meta.label}</span>
                            </span>
                          </div>

                          <h3 className="font-display text-xl sm:text-2xl font-semibold text-white tracking-tight leading-snug">
                            {project.title}
                          </h3>

                          <div className="rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5">
                            <p className="text-xs font-medium tracking-[0.01em] text-blue-300/95">
                              Outcome
                            </p>
                            <p className="font-display text-sm sm:text-base font-medium text-white tracking-tight mt-0.5 leading-snug">
                              {project.metrics}
                            </p>
                          </div>

                          {project.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-0.5">
                              {project.tags.slice(0, 5).map((tag) => (
                                <span
                                  key={tag}
                                  className="text-xs font-mono px-2.5 py-1 rounded-full bg-white/[0.07] border border-white/12 text-slate-200"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="pt-3.5 border-t border-white/12 flex flex-wrap items-center justify-between gap-3">
                          <Link
                            href={href}
                            tabIndex={isCardFlipped ? undefined : -1}
                            className="group/backlink min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2563EB] hover:bg-blue-500 text-white text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                          >
                            <span>Read Full Case Study</span>
                            <ArrowRight
                              className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover/backlink:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </Link>

                          {workCard.flipOnClick && (
                            <button
                              type="button"
                              data-no-flip
                              tabIndex={isCardFlipped ? undefined : -1}
                              onClick={() => toggleCardFlip(cardKey)}
                              aria-label={`Flip ${project.title} card to front`}
                              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/15 bg-white/[0.06] hover:bg-white/12 text-xs font-medium text-slate-200 hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                            >
                              <RotateCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>Flip to front</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );

                    return (
                      <motion.article
                        key={cardKey}
                        layout={!prefersReduced}
                        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -10, scale: 0.98 }}
                        transition={{
                          duration: prefersReduced ? 0 : 0.26,
                          ease: EASE_ARCHITECTURAL,
                        }}
                        className="w-[85vw] max-w-[340px] md:w-auto md:max-w-none shrink-0 snap-start flex"
                      >
                        <TiltedCard
                          containerWidth="100%"
                          containerHeight="100%"
                          className="w-full h-full flex-1 min-h-[420px] sm:min-h-0"
                          axis={workCard.axis}
                          rotateAmplitude={workCard.rotateAmplitude}
                          scaleOnHover={workCard.scaleOnHover}
                          perspective={workCard.perspective}
                          smoothness={workCard.smoothness}
                          glare={workCard.glare}
                          glareColor={workCard.glareColor}
                          shadow={workCard.shadow}
                          parallax={workCard.parallax}
                          radius={workCard.radius}
                          showTooltip={workCard.showTooltip}
                          displayOverlayContent={workCard.displayOverlayContent}
                          overlayDepth={28}
                          overlayContent={overlayContent}
                          backContent={backContent}
                          flipOnClick={workCard.flipOnClick}
                          flipped={workCard.flipOnClick ? isCardFlipped : false}
                          onFlip={(next) =>
                            setFlippedCards((prev) => ({ ...prev, [cardKey]: next }))
                          }
                          reverse={workCard.reverse}
                          trackWindow={workCard.trackWindow}
                          floating={workCard.floating}
                          intro={workCard.intro}
                          introDelay={idx * 60}
                          captionText={project.metrics || 'View Case Study'}
                        >
                          <div
                            className={`h-full w-full bg-white text-slate-950 border border-white/15 flex ${
                              isSingleFeatured ? 'flex-col lg:grid lg:grid-cols-12' : 'flex-col'
                            }`}
                            style={{
                              borderRadius: workCard.radius,
                              transformStyle: 'preserve-3d',
                            }}
                          >
                            <TiltedCardLayer
                              depth={18}
                              className={
                                isSingleFeatured
                                  ? 'lg:col-span-6 p-3 pb-0 lg:p-3 lg:pr-0'
                                  : 'p-3 pb-0'
                              }
                            >
                              <Link
                                href={href}
                                tabIndex={isCardFlipped ? -1 : undefined}
                                className="block group overflow-hidden rounded-[18px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
                              >
                                <ShowcaseImage
                                  src={project.image}
                                  alt={`${project.title} — ${project.metrics}`}
                                  ratio="16/10"
                                  className="!rounded-[18px] !border-0"
                                />
                              </Link>
                            </TiltedCardLayer>

                            <div
                              className={`${
                                isSingleFeatured
                                  ? `lg:col-span-6 p-5 sm:p-8 ${
                                      workCard.displayOverlayContent && workCard.flipOnClick
                                        ? 'lg:pt-14'
                                        : ''
                                    }`
                                  : 'p-5 sm:p-6'
                              } flex-1 flex flex-col justify-between gap-4`}
                            >
                              <div className="space-y-3">
                                {!workCard.displayOverlayContent && (
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-xs font-semibold text-[#2563EB]">
                                      <CategoryIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                      <span>{meta.label}</span>
                                    </span>

                                    {workCard.flipOnClick && (
                                      <button
                                        type="button"
                                        data-no-flip
                                        tabIndex={isCardFlipped ? -1 : undefined}
                                        onClick={() => toggleCardFlip(cardKey)}
                                        aria-label={`Flip ${project.title} card to inspect outcome and stack`}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                                      >
                                        <RotateCw className="w-3 h-3 shrink-0" aria-hidden="true" />
                                        <span>Flip</span>
                                      </button>
                                    )}
                                  </div>
                                )}

                                <h3 className="font-display text-xl sm:text-2xl font-medium text-slate-950 tracking-tight leading-snug">
                                  <Link
                                    href={href}
                                    tabIndex={isCardFlipped ? -1 : undefined}
                                    className="hover:text-[#2563EB] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded"
                                  >
                                    {project.title}
                                  </Link>
                                </h3>

                                <p className="text-sm sm:text-base text-slate-600 leading-[1.6] line-clamp-2 sm:line-clamp-3 [text-wrap:pretty]">
                                  {project.description}
                                </p>
                              </div>

                              <div className="space-y-3 pt-4 border-t border-slate-100">
                                <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 px-3.5 py-2.5">
                                  <p className="text-xs font-medium tracking-[0.01em] text-slate-600">
                                    Outcome
                                  </p>
                                  <p className="font-display text-base font-medium text-slate-950 tracking-tight mt-0.5 line-clamp-1">
                                    {project.metrics}
                                  </p>
                                </div>

                                <div className="flex items-center justify-between gap-3">
                                  <span className="text-xs font-mono text-slate-600 truncate">
                                    {project.tags.slice(0, 3).join(' · ')}
                                  </span>
                                  <Link
                                    href={href}
                                    tabIndex={isCardFlipped ? -1 : undefined}
                                    className="group/link min-h-[44px] inline-flex items-center gap-1.5 font-semibold text-sm text-slate-950 hover:text-[#2563EB] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded"
                                  >
                                    <span>Architecture breakdown</span>
                                    <ArrowUpRight
                                      className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
                                      aria-hidden="true"
                                    />
                                  </Link>
                                </div>
                              </div>
                            </div>
                          </div>
                        </TiltedCard>
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            </>
          )}
        </div>
      </section>

      {/* 3. IN-HOUSE SOFTWARE PRODUCTS */}
      <ProductLinks variant="compact" />

      {/* 4. CTA BANNER */}
      <CTABanner
        title="Planning a similar migration or product build?"
        subtitle="Share your current stack and schedule constraints. An engineering lead will respond the same day."
        buttonText="Book a call"
        buttonHref="/contact"
      />
    </div>
  );
}
