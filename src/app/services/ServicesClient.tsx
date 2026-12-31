'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import Button from '@/components/ui/Button';
import { FaqBand } from '@/components/ui/FaqList';
import { SERVICE_PILLARS } from '@/lib/seo-pillars';
import { sanitizeSafeUrl } from '@/lib/admin-types';
import { useSiteContent } from '@/lib/site-store';

const PLAIN_SERVICE_COPY: Record<string, { label: string; summary: string }> = {
  'website-development': {
    label: 'Websites',
    summary: 'Fast marketing websites, customer portals, and web apps built for real traffic and SEO.',
  },
  'custom-software-development': {
    label: 'Custom Software',
    summary: 'Internal tools, ERP dashboards, billing systems, and replacements for slow legacy software.',
  },
  'saas-development': {
    label: 'SaaS Products',
    summary: 'Multi-tenant platforms with user accounts, roles, subscriptions, and admin dashboards.',
  },
  'digital-product-engineering': {
    label: 'Product Engineering',
    summary: 'Senior engineers working directly inside your Git repository to ship features and fix bottlenecks.',
  },
  'ai-systems-automation': {
    label: 'AI & Automation',
    summary: 'Internal search, document assistants, and workflow automation connected to your real permissions.',
  },
  'cloud-infrastructure-data': {
    label: 'Cloud & Data',
    summary: 'Cloud deployment, database migrations, automated backups, CI/CD pipelines, and monitoring.',
  },
};

export default function ServicesPage() {
  const { content } = useSiteContent();
  const sp = content.servicesPage?.[0];
  const processStepsList = sp?.processSteps ?? [];
  const technicalFaqs = sp?.faqs ?? [];
  const metricsList = sp?.metrics ?? [];
  const intro = content.faqIntro;

  const heroTitle =
    sp?.heroTitle?.trim() ||
    'We build websites, software, SaaS, AI tools, and cloud systems.';
  const heroSubtitle =
    sp?.heroSubtitle?.trim() ||
    'Pick a fixed project scope or embed senior engineers inside your team. You own 100% of the code from day one.';
  const activePillars = (content.servicePillars ?? SERVICE_PILLARS).filter(
    (p) => !('enabled' in p && p.enabled === false)
  );

  return (
    <div className="min-h-screen w-full bg-white text-slate-900 overflow-x-clip">
      {/* 1. Plain-English Bold Hero */}
      <section className="pt-28 pb-12 sm:pt-36 sm:pb-16">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-6">
          <Breadcrumbs
            items={[
              { name: 'Home', href: '/' },
              { name: 'Services' },
            ]}
          />

          <h1 className="font-display text-4xl sm:text-5xl lg:text-7xl font-semibold tracking-tight text-slate-950 leading-[1.04] max-w-5xl [text-wrap:balance]">
            {heroTitle}
          </h1>

          <p className="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-2xl [text-wrap:pretty]">
            {heroSubtitle}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button href="/contact" variant="primary" size="lg">
              Book a call
            </Button>
            <Button href="/work" variant="outline" size="lg">
              See our work
            </Button>
          </div>

          {metricsList.length > 0 && (
            <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
              {metricsList.map((metric) => (
                <div key={metric.id} className="space-y-1">
                  <p className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950 tabular-nums">
                    {metric.value}
                  </p>
                  <p className="text-sm text-slate-600">{metric.label}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 2. Clear 6-Row Services Index (Dark Contrast, Zero Cards) */}
      <section
        id="core-services"
        aria-label="Core services"
        className="w-full bg-slate-950 text-white py-14 sm:py-20 scroll-mt-20"
      >
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white">
              What we build
            </h2>
            <p className="text-sm font-mono text-slate-400">
              {activePillars.length} core services
            </p>
          </div>

          <div className="divide-y divide-white/12 border-y border-white/12">
            {activePillars.map((pillar, idx) => {
              const defaultPillar = SERVICE_PILLARS.find((d) => d.slug === pillar.slug);
              const plain = PLAIN_SERVICE_COPY[pillar.slug];
              const displayLabel =
                defaultPillar && pillar.shortName === defaultPillar.shortName
                  ? plain?.label || pillar.shortName
                  : pillar.shortName;
              const displaySummary =
                defaultPillar && pillar.heroSummary === defaultPillar.heroSummary
                  ? plain?.summary || pillar.heroSummary
                  : pillar.heroSummary;
              return (
                <Link
                  key={pillar.slug}
                  href={`/services/${pillar.slug}`}
                  className="group py-7 sm:py-9 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 items-baseline transition-colors hover:bg-white/[0.02] -mx-4 px-4 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <span className="md:col-span-1 font-mono text-xs text-slate-500 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="md:col-span-4 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white group-hover:text-blue-400 transition-colors">
                    {displayLabel}
                  </h3>
                  <p className="md:col-span-5 text-base text-slate-300 leading-relaxed [text-wrap:pretty]">
                    {displaySummary}
                  </p>
                  <span className="md:col-span-2 md:justify-self-end inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 group-hover:text-white whitespace-nowrap pt-1 md:pt-0">
                    <span>Details</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Simple Process Steps (Only if CMS configured) */}
      {processStepsList.length > 0 && (
        <section className="py-14 sm:py-20 bg-white">
          <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-10">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950">
              How projects work
            </h2>

            <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pt-6 border-t border-slate-200">
              {processStepsList.map((step, idx) => (
                <li key={step.id || step.title} className="space-y-2.5">
                  <span className="font-mono text-xs text-blue-700 tabular-nums">
                    {step.step || String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="font-display text-xl font-semibold tracking-tight text-slate-950">
                    {step.title}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* 4. CRED-Style Full-Width Collapsible FAQ Band */}
      {technicalFaqs.length > 0 && (
        <FaqBand
          id="faq"
          ariaLabel="Services frequently asked questions"
          label="FAQs"
          title={intro?.headline || 'Common questions'}
          subtitle={
            intro?.subtitle ||
            'Straight answers about source ownership, security practices, and how we work with your team.'
          }
          faqs={technicalFaqs}
          tone="dark"
          ctaLabel={intro?.showIntroCard !== false ? intro?.cardTitle || 'Book an Intro Call' : undefined}
          ctaMeta={intro?.cardRole || 'Engineering Lead · Factual Technologies'}
          ctaHref={sanitizeSafeUrl(intro?.ctaHref, '/contact')}
        />
      )}

    </div>
  );
}
