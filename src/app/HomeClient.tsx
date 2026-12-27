'use client';

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

import {
  services as defaultServices,
} from "@/lib/data";
import { techWallItems } from "@/components/ui/TechIcons";
import { ARTICLES_DEC_2026 } from "@/lib/articles-dec2026";
import type { BlogArticle } from "@/lib/articles-shared";
import {
  DEFAULT_APPROACH,
  DEFAULT_DESIGN_GALLERY,
  DEFAULT_DRIFT_WALL,
  DEFAULT_ENGAGEMENT_BENEFITS,
  DEFAULT_FAQ_INTRO,
  DEFAULT_LATEST_INSIGHTS,
  DEFAULT_MANIFESTO,
  DEFAULT_SCROLL_STACK,
  DEFAULT_TESTIMONIALS_SECTION,
  DEFAULT_WORKFLOW_STAGE,
  DEFAULT_WORK_SECTION,
  useSiteContent,
} from "@/lib/site-store";
import { resolveServiceVisual } from "@/lib/service-media";

import Button from "@/components/ui/Button";
import Logo from "@/components/ui/Logo";
import SectionHeader from "@/components/ui/SectionHeader";
import DriftWall from "@/components/ui/DriftWall";
import ScrollStack, { ScrollStackItem } from "@/components/ui/ScrollStack";
import CTABanner from "@/components/layout/CTABanner";
import ApproachTrack from "@/components/sections/ApproachTrack";
import CaseStudyDeck from "@/components/sections/CaseStudyDeck";
import DesignShowcase from "@/components/sections/DesignShowcase";
import EngagementBenefits from "@/components/sections/EngagementBenefits";
import HeroSection from "@/components/sections/HeroSection";
import LatestInsights from "@/components/sections/LatestInsights";
import ManifestoSection from "@/components/sections/ManifestoSection";
import ProductLinks from "@/components/sections/ProductLinks";
import TestimonialsCarousel from "@/components/sections/TestimonialsCarousel";
import WorkflowStage from "@/components/sections/WorkflowStage";
import {
  InfiniteSlider,
  KineticHeading,
  Reveal,
} from "@/components/motion-primitives";
import FaqList from "@/components/ui/FaqList";
import { HOME_FAQS } from "@/lib/seo";
import {
  DEVELOPMENT_SERVICE_SLUGS,
  SERVICE_PILLARS,
  getServicePillarHref,
} from "@/lib/seo-pillars";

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

interface HomeClientProps {
  latestArticles?: BlogArticle[];
}

export default function HomePage({ latestArticles }: HomeClientProps = {}) {
  const { content } = useSiteContent();

  const activeClients = content.clients ?? marqueeCompanies;
  const activeServices = (content.services ?? defaultServices).filter((s) => !("enabled" in s) || s.enabled !== false);
  const activeProjects = content.projects.filter((p) => p.featuredOnHome !== false);
  const cta = content.ctaBanner;

  const driftWallConfig = content.driftWall ?? DEFAULT_DRIFT_WALL;
  const scrollStackConfig = content.scrollStack ?? DEFAULT_SCROLL_STACK;
  const manifestoConfig = content.manifesto ?? DEFAULT_MANIFESTO;
  const approachConfig = content.approach ?? DEFAULT_APPROACH;
  const workflowStageConfig = content.workflowStage ?? DEFAULT_WORKFLOW_STAGE;
  const workSectionConfig = content.workSection ?? DEFAULT_WORK_SECTION;
  const designGalleryConfig = content.designGallery ?? DEFAULT_DESIGN_GALLERY;
  const testimonialsSectionConfig = content.testimonialsSection ?? DEFAULT_TESTIMONIALS_SECTION;
  const engagementBenefitsConfig = content.engagementBenefits ?? DEFAULT_ENGAGEMENT_BENEFITS;
  const latestInsightsConfig = content.latestInsights ?? DEFAULT_LATEST_INSIGHTS;
  const faqIntroConfig = content.faqIntro ?? DEFAULT_FAQ_INTRO;

  const resolvedArticles =
    latestArticles !== undefined ? latestArticles : ARTICLES_DEC_2026.slice(0, 6);

  const seenServiceHrefs = new Set(activeServices.map((s) => getServicePillarHref(s.title)));
  const allServiceCards = [
    ...activeServices.map((s, i) => ({
      id: (s as { id?: string }).id || `svc-${i}`,
      title: s.title,
      href: getServicePillarHref(s.title),
      media: resolveServiceVisual(s),
    })),
    ...SERVICE_PILLARS.filter(
      (pillar) =>
        DEVELOPMENT_SERVICE_SLUGS.some((slug) => slug === pillar.slug) &&
        !seenServiceHrefs.has(`/services/${pillar.slug}`)
    ).map((pillar) => ({
      id: `pillar-${pillar.slug}`,
      title: pillar.title,
      href: `/services/${pillar.slug}`,
      media: resolveServiceVisual({ title: pillar.title, icon: pillar.slug }),
    })),
  ];

  return (
    <div className="flex flex-col w-full bg-transparent text-slate-900 overflow-x-clip">
      {/* 1. HERO (Immediate 3D wireframe) */}
      <HeroSection />

      {/* 2. COMPACT PARTNER MARQUEE STRIP */}
      {activeClients.length > 0 && (
        <Reveal y={10} duration={0.5}>
          <section aria-label="Partner organizations" className="py-5 bg-slate-50/70">
            <div className="w-full px-6 sm:px-10 lg:px-14 relative overflow-hidden">
              <div
                className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-slate-50/80 to-transparent z-10"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-slate-50/80 to-transparent z-10"
                aria-hidden="true"
              />

              <InfiniteSlider gap={44} speed={36} speedOnHover={14}>
                {activeClients.map((name, i) => (
                  <span
                    key={`partner-${i}`}
                    className="text-slate-600 font-display font-semibold text-base tracking-tight select-none whitespace-nowrap"
                  >
                    {name}
                  </span>
                ))}
              </InfiniteSlider>
            </div>
          </section>
        </Reveal>
      )}

      {/* 3. SCROLL-SCRUB MANIFESTO & BENCHMARK LAURELS */}
      <ManifestoSection config={manifestoConfig} />

      {/* 4. ENGINEERING SERVICES (Visual-led cards with concise copy + clean action pills) */}
      <section id="services" className="py-12 sm:py-22 bg-transparent">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 sm:pb-6">
            <SectionHeader
              align="left"
              title="Engineering Services"
              subtitle="Product software, internal AI systems, and cloud infrastructure—clear scope, clean code."
              className="!mb-0"
            />
            <Link
              href="/services"
              className="group inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-slate-900 hover:text-blue-600 underline underline-offset-4 decoration-slate-300 hover:decoration-blue-600 transition-colors shrink-0 self-start sm:self-end"
            >
              <span>All engineering services</span>
              <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </Link>
          </div>

          {allServiceCards.length > 0 && (
            <div className="mt-8 sm:mt-10 max-w-[1120px] mx-auto">
              <ScrollStack
                useWindowScroll
                smoothScroll={scrollStackConfig.smoothScroll}
                innerClassName="!px-0"
                itemDistance={scrollStackConfig.itemDistance}
                itemStackDistance={scrollStackConfig.itemStackDistance}
                stackPosition={`${scrollStackConfig.stackPositionPct}%`}
                itemScale={scrollStackConfig.itemScale}
                baseScale={scrollStackConfig.baseScale}
                dimAmount={scrollStackConfig.dimAmount}
                blurAmount={scrollStackConfig.blurAmount}
                tiltAmount={scrollStackConfig.tiltAmount}
                rotationAmount={scrollStackConfig.rotationAmount}
                holdDistance={scrollStackConfig.holdDistance}
                snap={scrollStackConfig.snap}
              >
                {allServiceCards.map((card) => (
                  <ScrollStackItem
                    key={card.id}
                    itemClassName="group !p-0 overflow-hidden bg-slate-950 border border-slate-800/80"
                    style={{ height: `clamp(158px, 42vw, ${scrollStackConfig.cardHeight}px)` }}
                  >
                    <article className="relative w-full h-full">
                      <Image
                        src={card.media.src}
                        alt={card.media.alt}
                        fill
                        sizes="(max-width: 768px) 100vw, 92vw"
                        className="object-cover object-center"
                      />
                      <div
                        className="absolute inset-0 bg-gradient-to-b from-slate-950/60 via-slate-950/50 to-slate-950/80"
                        aria-hidden="true"
                      />
                      <div className="relative z-10 h-full w-full flex flex-col items-center justify-center px-6 sm:px-14 text-center">
                        <h3 className="font-display text-2xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white leading-[1.1] max-w-3xl">
                          {card.title}
                        </h3>
                      </div>
                      <Link
                        href={card.href}
                        aria-label={`View more about ${card.title}`}
                        className="group/btn absolute bottom-4 right-4 sm:bottom-5 sm:right-5 z-20 inline-flex items-center gap-1 min-h-[38px] px-4 py-1.5 rounded-full bg-white/95 hover:bg-white text-slate-950 text-xs sm:text-sm font-semibold shadow-md transition-[background-color,transform] duration-200 active:scale-[0.97]"
                      >
                        <span>View more</span>
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" aria-hidden="true" />
                      </Link>
                    </article>
                  </ScrollStackItem>
                ))}
              </ScrollStack>
            </div>
          )}
        </div>
      </section>

      {/* 5. STICKY HORIZONTAL APPROACH TRACK (Notched obsidian/light monolith cards) */}
      <ApproachTrack config={approachConfig} />

      {/* 6. ENGINEERING & AI WORKFLOW STAGES (Dark-to-light transition + 4-tab switcher) */}
      <WorkflowStage config={workflowStageConfig} />

      {/* 7. SOFTWARE PRODUCTS (Visual UI Bento Showcase) */}
      <ProductLinks variant="showcase" />

      {/* 8. FEATURED CASE STUDIES (Sticky 3D Upward-Peel Deck) */}
      <CaseStudyDeck config={workSectionConfig} projects={activeProjects} />

      {/* 9. TECHNOLOGY STACK (3D perspective DriftWall grid) */}
      <section id="tech-stack" className="py-12 sm:py-20 bg-slate-50/40 overflow-hidden">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          <SectionHeader
            align="left"
            title="Core Technology Stack"
            subtitle="Open-source runtimes, cloud primitives, and typed application frameworks chosen for long-term maintenance."
          />
        </div>

        <Reveal delay={0.08} y={18}>
          <div className="mt-6 sm:mt-8 h-[300px] sm:h-[420px] lg:h-[460px] w-full">
            <DriftWall items={techWallItems} {...driftWallConfig} />
          </div>
        </Reveal>
      </section>

      {/* 10. LATEST DESIGN SHOWCASE (Physics-packed Masonry & FLIP Lightbox) */}
      <DesignShowcase config={designGalleryConfig} />

      {/* 11. CLIENT TESTIMONIALS SPOTLIGHT SLIDER */}
      <TestimonialsCarousel
        config={testimonialsSectionConfig}
        testimonials={content.testimonials || []}
      />

      {/* 11. ENGAGEMENT & RETAINER BENEFITS */}
      <EngagementBenefits config={engagementBenefitsConfig} />

      {/* 12. LATEST ENGINEERING INSIGHTS */}
      <LatestInsights config={latestInsightsConfig} articles={resolvedArticles} />

      {/* 13. FREQUENTLY ASKED QUESTIONS + INTRO CALL CARD */}
      <section id="faq" className="py-12 sm:py-24 bg-transparent">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            <div className="space-y-3">
              <KineticHeading
                text={faqIntroConfig.headline}
                highlight={faqIntroConfig.gradientHighlight}
                tone="light"
                className="font-display text-3xl sm:text-4xl lg:text-[44px] font-semibold tracking-tight text-slate-950 leading-[1.12] max-w-xl"
              />
              {faqIntroConfig.subtitle && (
                <p className="text-base text-slate-600 leading-relaxed max-w-md">
                  {faqIntroConfig.subtitle}
                </p>
              )}
            </div>

            {faqIntroConfig.showIntroCard ? (
              <Link
                href={faqIntroConfig.ctaHref || "/contact"}
                className="group block max-w-xl rounded-2xl bg-slate-50/90 hover:bg-white border border-slate-200/90 hover:border-slate-300 p-4 shadow-[0_8px_24px_-16px_rgba(15,23,42,0.14)] hover:shadow-[0_14px_34px_-18px_rgba(15,23,42,0.18)] transition-[background-color,border-color,box-shadow] duration-200"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="relative w-14 h-14 rounded-xl bg-slate-950 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <Logo variant="dark" size="sm" showText={false} />
                      <span
                        aria-hidden="true"
                        className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-blue-600 ring-2 ring-white"
                      />
                    </div>
                    <div className="min-w-0">
                      {faqIntroConfig.cardEyebrow && (
                        <div className="text-xs font-mono tracking-[0.01em] text-blue-600 font-medium">
                          {faqIntroConfig.cardEyebrow}
                        </div>
                      )}
                      <div className="font-display text-lg font-semibold tracking-tight text-slate-950 truncate">
                        {faqIntroConfig.cardTitle}
                      </div>
                      {faqIntroConfig.cardRole && (
                        <div className="text-xs sm:text-sm text-slate-600 truncate mt-0.5">
                          {faqIntroConfig.cardRole}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 group-hover:bg-blue-600 group-hover:border-blue-600 group-hover:text-white text-slate-700 flex items-center justify-center transition-colors shrink-0">
                    <ArrowUpRight
                      className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </Link>
            ) : (
              <Reveal delay={0.12} y={12} className="pt-2">
                <Button href="/contact" variant="outline" size="md">
                  Ask our engineers
                </Button>
              </Reveal>
            )}
          </div>

          <Reveal delay={0.08} y={20} className="lg:col-span-7">
            <FaqList faqs={HOME_FAQS} surface="card" />
          </Reveal>
        </div>
      </section>

      {/* 14. CTA BANNER */}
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
