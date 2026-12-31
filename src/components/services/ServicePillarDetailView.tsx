"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import { FaqBand } from "@/components/ui/FaqList";
import { resolveServiceVisual } from "@/lib/service-media";
import type { ServicePillarSpec } from "@/lib/seo-pillars";

/**
 * Bold, uncluttered service detail upper section: large editorial hero,
 * single unframed photo, open dark capability/deliverable rows, and simple steps.
 */
export function ServicePillarUpperShowcase({
  pillar,
}: {
  pillar: ServicePillarSpec;
}) {
  const heroVisual = resolveServiceVisual({ title: pillar.title });
  const steps = pillar.deliverySteps ?? [];

  return (
    <>
      {/* 1. Bold Hero & Single Clean Photo */}
      <section className="pt-28 pb-12 sm:pt-36 sm:pb-16 bg-white text-slate-950">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-6">
          <Breadcrumbs
            items={[
              { name: "Home", href: "/" },
              { name: "Services", href: "/services" },
              { name: pillar.shortName },
            ]}
          />

          <h1 className="font-display text-4xl sm:text-5xl lg:text-7xl font-semibold tracking-tight text-slate-950 leading-[1.03] max-w-5xl [text-wrap:balance]">
            {pillar.title}
          </h1>

          <p className="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-3xl [text-wrap:pretty]">
            {pillar.heroSummary}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button href="/contact" variant="primary" size="lg">
              Book a call
            </Button>
            <Button href="/work" variant="outline" size="lg">
              See our work
            </Button>
          </div>

          <div className="pt-4">
            <div className="relative w-full aspect-[16/9] sm:aspect-[21/9] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80">
              <Image
                src={heroVisual.src}
                alt={heroVisual.alt}
                fill
                priority
                sizes="(max-width: 1360px) 100vw, 1360px"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. What You Get (Dark Full-Width Open Rows, Zero Cards) */}
      <section
        aria-label="Outcomes and deliverables"
        className="w-full bg-slate-950 text-white py-14 sm:py-24"
      >
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-16">
          {pillar.architectureHighlights.length > 0 && (
            <div className="space-y-6">
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white">
                What we build
              </h2>
              <div className="divide-y divide-white/12 border-y border-white/12">
                {pillar.architectureHighlights.map((item, idx) => (
                  <div
                    key={item.title}
                    className="py-7 sm:py-9 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 items-baseline"
                  >
                    <span className="md:col-span-1 font-mono text-xs text-slate-500 tabular-nums">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <h3 className="md:col-span-4 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                      {item.title}
                    </h3>
                    <p className="md:col-span-7 text-base sm:text-lg text-slate-300 leading-relaxed [text-wrap:pretty]">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(pillar.outcomes.length > 0 || pillar.deliverables.length > 0) && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
              {pillar.outcomes.length > 0 && (
                <div className="space-y-5">
                  <h2 className="text-xs font-mono text-slate-400">Outcomes</h2>
                  <ul className="divide-y divide-white/12 border-y border-white/12">
                    {pillar.outcomes.map((outcome) => (
                      <li key={outcome} className="py-4 text-base sm:text-lg text-slate-200 leading-relaxed">
                        {outcome}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {pillar.deliverables.length > 0 && (
                <div className="space-y-5">
                  <h2 className="text-xs font-mono text-slate-400">Deliverables</h2>
                  <ul className="divide-y divide-white/12 border-y border-white/12">
                    {pillar.deliverables.map((deliv, idx) => (
                      <li key={deliv} className="py-4 flex items-baseline gap-4 text-base sm:text-lg text-white">
                        <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span>{deliv}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {pillar.complianceStandards.length > 0 && (
            <p className="text-xs sm:text-sm font-mono text-slate-400 pt-2">
              Standards: {pillar.complianceStandards.join(" · ")}
            </p>
          )}
        </div>
      </section>

      {/* 3. Delivery Steps (Light Open Row, Zero Cards) */}
      {steps.length > 0 && (
        <section className="py-14 sm:py-20 bg-white text-slate-950">
          <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-10">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950">
              How it ships
            </h2>
            <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pt-6 border-t border-slate-200">
              {steps.map((step, idx) => (
                <li key={step.title} className="space-y-2.5">
                  <span className="font-mono text-xs text-blue-700 tabular-nums">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <h3 className="font-display text-xl font-semibold tracking-tight text-slate-950">
                    {step.title}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {step.detail}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}
    </>
  );
}

/**
 * Full-width CRED-style collapsible FAQ band plus clean single-line sibling service links.
 */
export function ServicePillarFaqAndSiblingBand({
  pillar,
  siblingPillars,
}: {
  pillar: ServicePillarSpec;
  siblingPillars: ReadonlyArray<ServicePillarSpec>;
}) {
  return (
    <>
      <FaqBand
        id="faq"
        ariaLabel={`${pillar.shortName} frequently asked questions`}
        label="FAQs"
        title={`${pillar.shortName} Questions`}
        subtitle="Direct answers on scoping, code ownership, and delivery."
        faqs={pillar.faqs}
        tone="dark"
        ctaLabel="Book an Intro Call"
        ctaMeta="Engineering Lead · Factual Technologies"
        ctaHref="/contact"
      />

      {siblingPillars.length > 0 && (
        <section
          aria-label={`Other services related to ${pillar.shortName}`}
          className="py-14 sm:py-20 bg-white text-slate-950"
        >
          <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-6">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950">
                Other services
              </h2>
              <Link
                href="/services"
                className="text-sm font-medium text-slate-600 hover:text-slate-950"
              >
                All services
              </Link>
            </div>

            <div className="divide-y divide-slate-200 border-y border-slate-200">
              {siblingPillars.map((other) => (
                <Link
                  key={other.slug}
                  href={`/services/${other.slug}`}
                  className="group py-5 flex items-center justify-between gap-4 text-lg sm:text-xl font-display font-medium text-slate-900 hover:text-blue-700 transition-colors"
                >
                  <span>{other.title}</span>
                  <ArrowUpRight className="w-5 h-5 text-slate-400 group-hover:text-blue-700 shrink-0" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
