'use client';

import CTABanner from '@/components/layout/CTABanner';
import {
  BeforeAfterShowcase,
  ServicesHero,
} from '@/components/services/ServicesHeroAndCompare';
import {
  DarkTelemetryStage,
  HowWeHelpAndServicesBento,
  StandardsAndStickyProcess,
} from '@/components/services/ServicesBentoAndProcess';
import {
  ComparisonAndSpecialties,
  ServicesFaqAndIntro,
  ServicesWorkAndFilterShowcase,
} from '@/components/services/ServicesShowcaseAndFaq';
import { services as defaultServices } from '@/lib/data';
import { useSiteContent } from '@/lib/site-store';

export default function ServicesPage() {
  const { content } = useSiteContent();
  const activeServices = content.services ?? defaultServices;
  const activeProjects = content.projects ?? [];
  const sp = content.servicesPage?.[0];
  const processStepsList = sp?.processSteps ?? [];
  const technicalFaqs = sp?.faqs ?? [];
  const metricsList = sp?.metrics ?? [];
  const strategicPillars = sp?.strategicPillars ?? [];

  return (
    <div className="min-h-screen bg-transparent text-slate-900 overflow-x-clip">
      {/* 1. HERO SECTION */}
      <ServicesHero sp={sp} metrics={metricsList} clients={content.clients} />

      {/* 2. INTERACTIVE BEFORE / AFTER ARCHITECTURE COMPARISON */}
      <BeforeAfterShowcase />

      {/* 3. DARK TELEMETRY & LIVE ARCHITECTURE SIGNAL STAGE */}
      <DarkTelemetryStage metrics={metricsList} />

      {/* 4 & 5. HOW WE HELP ENTRY PATHS + CORE SERVICES BENTO */}
      <HowWeHelpAndServicesBento services={activeServices} />

      {/* 6. ENGINEERING STANDARDS & STICKY DELIVERY PROCESS */}
      <StandardsAndStickyProcess
        strategicPillars={strategicPillars}
        processSteps={processStepsList}
      />

      {/* 7. DARK CASE STUDY CAROUSEL & FILTERABLE DOMAIN SHOWCASE */}
      <ServicesWorkAndFilterShowcase projects={activeProjects} />

      {/* 8. ENGAGEMENT COMPARISON MATRIX & SPECIALIZED TRACKS */}
      <ComparisonAndSpecialties />

      {/* 9. STICKY FAQ & INTRO CALL + CTA BANNER */}
      <ServicesFaqAndIntro faqs={technicalFaqs} intro={content.faqIntro} />

      <CTABanner
        title={content.ctaBanner?.title || "Discuss your upcoming software roadmap"}
        subtitle={
          content.ctaBanner?.subtitle ||
          "Tell us what you are building or migrating. An engineering lead will review your note and reply the same day."
        }
        buttonText={content.ctaBanner?.buttonText || "Book a call"}
        buttonHref={content.ctaBanner?.buttonHref || "/contact"}
        secondaryCtaText={content.ctaBanner?.secondaryCtaText}
        secondaryCtaHref={content.ctaBanner?.secondaryCtaHref}
      />
    </div>
  );
}
