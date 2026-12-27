'use client';

import React from 'react';
import Link from 'next/link';
import { useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
} from 'lucide-react';
import {
  PiChatTextDuotone as MessageSquare,
  PiCpuDuotone as BrainCircuit,
  PiGitBranchDuotone as GitBranch,
  PiMapPinDuotone as MapPin,
  PiPulseDuotone as Activity,
  PiShieldCheckDuotone as ShieldCheck,
  PiStackDuotone as Layers,
} from 'react-icons/pi';
import Button from '@/components/ui/Button';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import BlurHighlight from '@/components/ui/BlurHighlight';
import { ShowcaseImage } from '@/components/ui/EditorialMedia';
import CTABanner from '@/components/layout/CTABanner';
import { siteConfig as defaultSiteConfig } from '@/lib/data';
import { useSiteContent } from '@/lib/site-store';
import {
  ClipReveal,
  KineticHeading,
  ParallaxFrame,
} from '@/components/motion-primitives';

const VALUE_ICONS = [Layers, Activity, ShieldCheck, MessageSquare] as const;

function splitHeadlineAccent(title: string): { lead: string; accent: string } {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length < 4) {
    return { lead: title.trim(), accent: '' };
  }
  return {
    lead: words.slice(0, -2).join(' '),
    accent: words.slice(-2).join(' '),
  };
}

export default function AboutPage() {
  const { content } = useSiteContent();
  const prefersReduced = Boolean(useReducedMotion());

  const about = content.aboutPage || {
    heroBadge: '',
    heroTitle: 'Senior software engineering without agency handoffs',
    heroSubtitle: defaultSiteConfig.description,
    foundingConvictionTitle: 'Senior engineers from kickoff through production handover',
    foundingConvictionText:
      'We started Factual Technologies so teams hiring outside engineering help get experienced builders who write production code directly inside their codebase.',
    values: [
      {
        id: 'val-1',
        title: 'Systems Depth',
        description:
          'Hands-on experience with database indexing, distributed queues, API latency, and infrastructure automation.',
      },
      {
        id: 'val-2',
        title: 'Built for Operations',
        description:
          'Structured logging, alerting thresholds, and rollback paths included before code reaches production.',
      },
      {
        id: 'val-3',
        title: 'Compliance Ready',
        description:
          'Familiarity with healthcare and financial audit controls translated directly into Terraform and CI guardrails.',
      },
      {
        id: 'val-4',
        title: 'Direct Collaboration',
        description:
          'Shared Slack channels, transparent repositories, and direct access to the engineers shipping the work.',
      },
    ],
  };

  const heroTitle =
    about.heroTitle?.trim() || 'Senior software engineering without agency handoffs';
  const heroSubtitle = about.heroSubtitle?.trim() || defaultSiteConfig.description;
  const heroBadge = about.heroBadge?.trim() || '';
  const { lead, accent } = splitHeadlineAccent(heroTitle);

  const foundingTitle =
    about.foundingConvictionTitle?.trim() ||
    'Senior engineers from kickoff through production handover';

  const valuesList = about.values && about.values.length > 0 ? about.values : [];
  const narrativeParagraphs =
    about.narrativeParagraphs ?? [
      about.foundingConvictionText ||
        'Many software consultancies pitch senior leads during discovery and hand delivery off to junior staff once a contract starts. We keep our pods small and staff every engagement with experienced engineers.',
      'Our team works directly inside your issue tracker, pull requests, and staging environments—pairing with your leads rather than operating behind account managers.',
      'When a project wraps, your team inherits readable architecture, test coverage, and runbooks they can maintain independently.',
    ];

  const vm = about.visionMission || {
    visionTitle: 'How we build AI systems',
    visionText:
      'Internal AI software only works when outputs are testable, permissions are enforced, and answers link back to primary records.',
    visionBullets: [
      'Evaluation suites run on every prompt and model change',
      'Document retrieval scoped to existing user permissions',
    ],
    missionTitle: 'How we run projects',
    missionText:
      'Clear scoping up front, small pull requests every day, and honest estimates when requirements shift.',
    missionBullets: [
      'Weekly demos running in staging',
      'Zero proprietary runtime dependencies',
    ],
  };

  const teamMembers = about.teamMembers ?? [];
  const officeAddress =
    content.contactPage?.officeAddress || content.meta?.address || 'Kutch, Gujarat, India';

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
    <p className="mt-5 font-sans text-base sm:text-lg leading-relaxed text-slate-600 max-w-2xl [text-wrap:pretty]">
      {heroSubtitle}
    </p>
  );

  const heroPhoto = (
    <ShowcaseImage
      src="/images/engineering-pair.jpg"
      alt="Two senior engineers collaborating at the studio desk"
      ratio="16/10"
      priority
      className="rounded-[20px] border-0"
    />
  );

  const boardPhoto = (
    <ShowcaseImage
      src="/images/architecture-board.jpg"
      alt="Architecture notes and schematic review in the Factual Technologies office"
      ratio="16/10"
      className="rounded-[18px]"
    />
  );

  return (
    <div className="w-full bg-transparent text-slate-900 overflow-x-clip">
      {/* 1. FULL-WIDTH SPLIT EDITORIAL HERO */}
      <section className="pt-24 pb-12 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-24 border-b border-slate-200/70 bg-[#F8FAFC]/70">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          <Breadcrumbs
            items={[
              { name: 'Home', href: '/' },
              { name: 'About' },
            ]}
            className="mb-6"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 items-center">
            <div className="lg:col-span-7 min-w-0">
              {heroBadge && (
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700">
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

              <div className="mt-7 flex flex-col sm:flex-row sm:items-center gap-3">
                <Button href="/contact" variant="primary" size="lg">
                  Book a call
                </Button>
                <Button href="#who-we-are" variant="outline" size="lg">
                  How we work
                </Button>
              </div>

              <div className="mt-7 pt-6 border-t border-slate-200/80 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-900">
                  <MapPin className="w-4 h-4 text-[#2563EB] shrink-0" aria-hidden="true" />
                  <span>{officeAddress}</span>
                </span>
                <span>Direct senior pods embedded in client Git repositories</span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-[26px] border border-slate-200/90 bg-white p-2 shadow-[0_28px_64px_-24px_rgba(15,23,42,0.18)]">
                {prefersReduced ? (
                  heroPhoto
                ) : (
                  <ParallaxFrame distance={14} className="rounded-[20px]">
                    {heroPhoto}
                  </ParallaxFrame>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. STUDIO STORY & ARCHITECTURE BOARD */}
      <section
        id="who-we-are"
        className="py-12 sm:py-20 lg:py-24 bg-transparent border-b border-slate-200/70 scroll-mt-20"
      >
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 xl:gap-16 items-start">
            <div className="lg:col-span-5 space-y-6">
              <KineticHeading
                text={foundingTitle}
                highlight="production handover"
                tone="light"
                as="h2"
                className="font-display text-2xl sm:text-3xl xl:text-[38px] font-medium tracking-tight text-slate-950 leading-[1.12] [text-wrap:balance]"
              />

              <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
                <span className="font-semibold text-slate-950">Factual Technologies</span>
                <span>{officeAddress}</span>
              </div>

              {prefersReduced ? (
                boardPhoto
              ) : (
                <ParallaxFrame distance={12} className="rounded-[18px]">
                  {boardPhoto}
                </ParallaxFrame>
              )}
            </div>

            <div className="lg:col-span-7 space-y-6">
              {narrativeParagraphs.length > 0 && (
                <div className="space-y-5 max-w-[68ch]">
                  {narrativeParagraphs.map((para, pIdx) => (
                    <BlurHighlight
                      key={pIdx}
                      as="p"
                      highlightedBits={[
                        'production code',
                        'senior engineers',
                        'zero agency layers',
                        'repositories',
                        'handover',
                        'experienced builders',
                        'direct ownership',
                      ]}
                      highlightColor="rgba(37, 99, 235, 0.14)"
                      highlightTextColor="#0F172A"
                      className={
                        pIdx === 0
                          ? 'text-lg sm:text-xl font-medium text-slate-900 leading-[1.55] [text-wrap:pretty]'
                          : 'text-base sm:text-[17px] text-slate-600 leading-[1.7] [text-wrap:pretty]'
                      }
                    >
                      {para}
                    </BlurHighlight>
                  ))}
                </div>
              )}

              <div className="pt-6 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Link
                  href="/services"
                  className="group rounded-2xl border border-slate-200/90 bg-[#F8FAFC] hover:bg-white hover:border-blue-300 p-5 flex items-center justify-between gap-4 transition-[background-color,border-color] duration-200"
                >
                  <div>
                    <div className="text-base font-semibold text-slate-950 group-hover:text-[#2563EB] transition-colors">
                      Engineering practices
                    </div>
                    <div className="text-sm text-slate-600 mt-0.5">
                      Product, AI RAG, and cloud delivery scopes
                    </div>
                  </div>
                  <ArrowUpRight
                    className="w-4 h-4 text-slate-500 group-hover:text-[#2563EB] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </Link>

                <Link
                  href="/work"
                  className="group rounded-2xl border border-slate-200/90 bg-[#F8FAFC] hover:bg-white hover:border-blue-300 p-5 flex items-center justify-between gap-4 transition-[background-color,border-color] duration-200"
                >
                  <div>
                    <div className="text-base font-semibold text-slate-950 group-hover:text-[#2563EB] transition-colors">
                      Production case studies
                    </div>
                    <div className="text-sm text-slate-600 mt-0.5">
                      Inspect architecture breakdowns and outcomes
                    </div>
                  </div>
                  <ArrowUpRight
                    className="w-4 h-4 text-slate-500 group-hover:text-[#2563EB] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. OBSIDIAN VISION & MISSION CONTRAST BAND */}
      <section
        aria-label="Engineering vision and project execution"
        className="relative py-12 sm:py-20 lg:py-24 bg-[#050814] text-white overflow-x-clip"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div
            className="absolute -top-24 left-1/2 -translate-x-1/2 w-[960px] max-w-[120vw] h-[460px] rounded-full opacity-85"
            style={{
              background:
                'radial-gradient(ellipse 68% 58% at 50% 42%, rgba(37, 99, 235, 0.22) 0%, rgba(56, 189, 248, 0.08) 44%, rgba(5, 8, 20, 0) 74%)',
            }}
          />
        </div>

        <div className="relative z-10 max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-8 sm:space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-white/10">
            <KineticHeading
              text="Engineering Priorities"
              highlight="Priorities"
              tone="dark"
              as="h2"
              className="font-display text-3xl sm:text-4xl lg:text-[44px] font-medium tracking-tight text-white leading-[1.12]"
            />
            <p className="text-base text-slate-200 max-w-2xl leading-relaxed [text-wrap:pretty]">
              Practical rules that guide how our teams write, test, and hand over software.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-8">
            <article className="rounded-[24px] border border-white/15 bg-white/[0.04] p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6 hover:border-blue-500/45 transition-colors">
              <div className="space-y-4">
                <div className="w-11 h-11 rounded-2xl bg-blue-600/20 border border-blue-500/35 text-blue-300 flex items-center justify-center">
                  <BrainCircuit className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-2xl sm:text-[26px] font-medium text-white tracking-tight">
                  {vm.visionTitle || 'How we build AI systems'}
                </h3>
                <p className="text-slate-200 text-base leading-[1.65] max-w-[60ch]">
                  {vm.visionText}
                </p>
              </div>

              {(vm.visionBullets || []).length > 0 && (
                <ul className="pt-5 border-t border-white/15 space-y-2.5 text-sm sm:text-base text-slate-100">
                  {(vm.visionBullets || []).map((bullet, bIdx) => (
                    <li key={bIdx} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-blue-400 shrink-0 mt-1" aria-hidden="true" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>

            <article className="rounded-[24px] border border-white/15 bg-white/[0.04] p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6 hover:border-blue-500/45 transition-colors">
              <div className="space-y-4">
                <div className="w-11 h-11 rounded-2xl bg-blue-600/20 border border-blue-500/35 text-blue-300 flex items-center justify-center">
                  <GitBranch className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-2xl sm:text-[26px] font-medium text-white tracking-tight">
                  {vm.missionTitle || 'How we run projects'}
                </h3>
                <p className="text-slate-200 text-base leading-[1.65] max-w-[60ch]">
                  {vm.missionText}
                </p>
              </div>

              {(vm.missionBullets || []).length > 0 && (
                <ul className="pt-5 border-t border-white/15 space-y-2.5 text-sm sm:text-base text-slate-100">
                  {(vm.missionBullets || []).map((bullet, bIdx) => (
                    <li key={bIdx} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-blue-400 shrink-0 mt-1" aria-hidden="true" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          </div>
        </div>
      </section>

      {/* 4. WORKING PRINCIPLES — COMPACT HORIZONTAL SWIPE ON MOBILE, FULL-WIDTH GRID ON DESKTOP */}
      {valuesList.length > 0 && (
        <section className="py-12 sm:py-20 lg:py-24 bg-[#F7F8FA]/70 border-b border-slate-200/70">
          <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-8 sm:space-y-12">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <KineticHeading
                text="What Clients Rely On"
                highlight="Rely On"
                tone="light"
                as="h2"
                className="font-display text-3xl sm:text-4xl lg:text-[44px] font-medium tracking-tight text-slate-950 leading-[1.12]"
              />
              <p className="text-base text-slate-600 max-w-2xl leading-relaxed [text-wrap:pretty]">
                Direct ownership and transparent habits rather than layered management.
              </p>
            </div>

            <div className="md:hidden inline-flex items-center gap-1.5 text-xs font-mono tracking-[0.01em] text-slate-600 -mb-4">
              <span>Swipe principles</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
            </div>

            <div className="flex md:grid overflow-x-auto md:overflow-visible snap-x md:snap-none snap-mandatory scroll-px-6 sm:scroll-px-10 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 -mx-6 px-6 sm:-mx-10 sm:px-10 md:mx-0 md:px-0 pb-2 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {valuesList.map((val, idx) => {
                const ValIcon = VALUE_ICONS[idx % VALUE_ICONS.length];
                return (
                  <article
                    key={val.id || val.title}
                    className="w-[82vw] max-w-[320px] md:w-auto md:max-w-none shrink-0 snap-start rounded-[24px] bg-white border border-slate-200/85 p-6 sm:p-7 flex flex-col justify-between gap-5 transition-colors duration-200 hover:border-blue-300"
                  >
                    <div className="space-y-4">
                      <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-100 text-[#2563EB] flex items-center justify-center">
                        <ValIcon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <h3 className="font-display text-xl font-medium text-slate-950 tracking-tight">
                        {val.title}
                      </h3>
                    </div>
                    <p className="text-sm sm:text-base text-slate-600 leading-[1.6] [text-wrap:pretty]">
                      {val.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 5. ENGINEERING LEADERSHIP (E-E-A-T Authority) */}
      {teamMembers.length > 0 && (
        <section className="py-12 sm:py-20 lg:py-24 bg-transparent border-b border-slate-200/70">
          <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-8 sm:space-y-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-3">
                <KineticHeading
                  text="Engineering Leadership"
                  highlight="Leadership"
                  tone="light"
                  as="h2"
                  className="font-display text-3xl sm:text-4xl lg:text-[44px] font-medium tracking-tight text-slate-950 leading-[1.12]"
                />
                <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed [text-wrap:pretty]">
                  The senior systems, AI, and cloud architects leading active builds and engineering writeups.
                </p>
              </div>
              <Link
                href="/blog"
                className="group min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-[#2563EB] underline underline-offset-4 decoration-slate-300 hover:decoration-[#2563EB] transition-colors shrink-0 self-start sm:self-end"
              >
                <span>Read engineering articles</span>
                <ArrowUpRight
                  className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>

            {teamMembers.length === 1 ? (
              <article className="rounded-[24px] border border-slate-200/90 bg-[#F8FAFC] p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
                <div className="lg:col-span-7 space-y-3">
                  <div>
                    <h3 className="font-display text-2xl sm:text-3xl font-medium text-slate-950 tracking-tight">
                      {teamMembers[0].name}
                    </h3>
                    <p className="text-sm font-semibold text-[#2563EB] mt-1">
                      {teamMembers[0].role}
                    </p>
                  </div>
                  <p className="text-base text-slate-600 leading-[1.65] max-w-[62ch]">
                    {teamMembers[0].bio}
                  </p>
                </div>

                <div className="lg:col-span-5 lg:border-l lg:border-slate-200/80 lg:pl-8 space-y-3">
                  <p className="text-xs font-medium tracking-[0.01em] text-slate-600">
                    Focus Areas
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {teamMembers[0].specialties.map((spec) => (
                      <span
                        key={spec}
                        className="text-xs font-mono px-3 py-1.5 rounded-full bg-white border border-slate-200 text-slate-800"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ) : (
              <div className="flex md:grid overflow-x-auto md:overflow-visible snap-x md:snap-none snap-mandatory scroll-px-6 sm:scroll-px-10 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 -mx-6 px-6 sm:-mx-10 sm:px-10 md:mx-0 md:px-0 pb-2 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {teamMembers.map((member) => (
                  <article
                    key={member.id}
                    className="w-[82vw] max-w-[330px] md:w-auto md:max-w-none shrink-0 snap-start rounded-[24px] border border-slate-200/90 bg-[#F8FAFC] p-6 sm:p-7 flex flex-col justify-between gap-5 transition-colors duration-200 hover:border-blue-300"
                  >
                    <div className="space-y-2.5">
                      <div>
                        <h3 className="font-display text-xl font-medium text-slate-950 tracking-tight">
                          {member.name}
                        </h3>
                        <p className="text-sm font-semibold text-[#2563EB] mt-0.5">
                          {member.role}
                        </p>
                      </div>
                      <p className="text-sm sm:text-base text-slate-600 leading-[1.6]">{member.bio}</p>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-4 border-t border-slate-200/80">
                      {member.specialties.map((spec) => (
                        <span
                          key={spec}
                          className="text-xs font-mono px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-700"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 6. CTA BANNER */}
      <CTABanner
        title={content.ctaBanner?.title || 'Discuss your upcoming software roadmap'}
        subtitle={
          content.ctaBanner?.subtitle ||
          'Tell us what you are building or migrating. An engineering lead will review your note and reply the same day.'
        }
        buttonText={content.ctaBanner?.buttonText || 'Book a call'}
        buttonHref={content.ctaBanner?.buttonHref || '/contact'}
      />
    </div>
  );
}
