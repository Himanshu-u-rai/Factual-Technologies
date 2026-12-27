import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";

export const instant = false;
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
} from "lucide-react";
import {
  PiClockDuotone as Clock,
  PiStackDuotone as Layers,
} from "react-icons/pi";

import CTABanner from "@/components/layout/CTABanner";
import JsonLd from "@/components/seo/JsonLd";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import BlurHighlight from "@/components/ui/BlurHighlight";
import { ShowcaseImage } from "@/components/ui/EditorialMedia";
import {
  buildBreadcrumbJsonLd,
  buildCaseStudyArticleJsonLd,
  buildPageMetadata,
} from "@/lib/seo";
import {
  getCaseStudyDetail,
  getCaseStudySlug,
  getServicePillarBySlug,
} from "@/lib/seo-pillars";
import { getPublicSiteContent } from "@/lib/server/public-content";
import { findProductForProject } from "@/lib/products";

const CATEGORY_LABELS: Record<string, string> = {
  ai: "AI & Automation",
  web: "Web Systems",
  cloud: "Cloud & DevOps",
  mobile: "Mobile & Offline Sync",
};

async function loadPublicProjects() {
  return (await getPublicSiteContent()).projects;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const projects = await loadPublicProjects();
  const project = projects.find((p) => getCaseStudySlug(p) === slug);

  if (!project) {
    return buildPageMetadata({
      title: "Case Study Not Found",
      description: "Browse verified engineering engagements by Factual Technologies.",
      path: "/work",
    });
  }

  return buildPageMetadata({
    title: `${project.title} — Case Study`,
    description: project.description,
    path: `/work/${slug}`,
    keywords: [project.title, project.category.toUpperCase(), ...project.tags, "Case Study"],
    type: "article",
    imagePath: project.image,
  });
}

export default async function CaseStudyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const projects = await loadPublicProjects();
  const idx = projects.findIndex((p) => getCaseStudySlug(p) === slug);
  if (idx === -1) {
    notFound();
  }

  const project = projects[idx];
  const product = findProductForProject(project.title);
  const detail = product
    ? {
        slug,
        challenge: product.audience,
        solutionArchitecture: product.workflows.map(
          (w) => `${w.title}: ${w.description}`
        ),
        outcomes: product.demoChecklist,
        pillarSlug: "custom-software-development",
        timelineLabel: "Product project overview",
      }
    : getCaseStudyDetail(project);
  const pillar = getServicePillarBySlug(detail.pillarSlug);
  const prevProject = projects[(idx - 1 + projects.length) % projects.length];
  const nextProject = projects[(idx + 1) % projects.length];
  const categoryLabel =
    CATEGORY_LABELS[project.category] ?? project.category.toUpperCase();

  return (
    <>
      <JsonLd
        id="ld-case-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Work", path: "/work" },
          { name: project.title, path: `/work/${detail.slug}` },
        ])}
      />
      <JsonLd
        id="ld-case-article"
        data={buildCaseStudyArticleJsonLd(project, detail)}
      />

      <div className="min-h-screen w-full bg-transparent text-slate-900 overflow-x-clip">
        {/* 1. FULL-WIDTH SPLIT HERO WITH METRIC CALLOUT & SHOWCASE IMAGE */}
        <section className="pt-24 pb-12 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-24 border-b border-slate-200/70 bg-[#F8FAFC]/70">
          <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
            <Breadcrumbs
              items={[
                { name: "Home", href: "/" },
                { name: "Work", href: "/work" },
                { name: project.title },
              ]}
              className="mb-6"
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 items-center">
              <div className="lg:col-span-6 min-w-0 space-y-6">
                <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium">
                  <span className="px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-[#2563EB] font-semibold">
                    {categoryLabel}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-slate-600 px-2.5 py-1 rounded-full bg-white border border-slate-200/90">
                    <Clock className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                    <span>{detail.timelineLabel}</span>
                  </span>
                </div>

                <h1 className="font-display text-4xl sm:text-5xl xl:text-[56px] font-semibold tracking-tight text-slate-950 leading-[1.07] [text-wrap:balance]">
                  {project.title}
                </h1>

                <p className="font-sans text-base sm:text-lg leading-relaxed text-slate-600 max-w-2xl [text-wrap:pretty]">
                  {project.description}
                </p>

                <div className="rounded-[20px] bg-white border border-slate-200/90 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_14px_40px_-24px_rgba(15,23,42,0.14)]">
                  <div className="min-w-0">
                    <p className="text-xs font-medium tracking-[0.01em] text-[#2563EB]">
                      Verified Outcome
                    </p>
                    <p className="font-display text-lg sm:text-xl font-medium text-slate-950 tracking-tight mt-1">
                      {project.metrics}
                    </p>
                  </div>
                  <Button
                    href="/contact"
                    variant="primary"
                    size="md"
                    className="shrink-0 w-full sm:w-auto"
                  >
                    Scope a similar build
                  </Button>
                </div>

                {project.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs font-mono px-3 py-1.5 rounded-full bg-white border border-slate-200/90 text-slate-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-6">
                <div className="rounded-[26px] border border-slate-200/90 bg-white p-2 shadow-[0_28px_64px_-24px_rgba(15,23,42,0.18)]">
                  <ShowcaseImage
                    src={project.image}
                    alt={`${project.title} — ${project.metrics}`}
                    ratio="16/10"
                    priority
                    className="rounded-[20px] border-0"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. OBSIDIAN CHALLENGE & ARCHITECTURE CONTRAST BAND */}
        <section
          aria-label="Engineering challenge and system architecture"
          className="relative py-12 sm:py-20 lg:py-24 bg-[#050814] text-white overflow-x-clip"
        >
          <div className="relative z-10 max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
            <div className="lg:col-span-5 space-y-5">
              <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-medium text-white tracking-tight leading-[1.12]">
                {product ? "Who the product serves" : "Engineering Challenge"}
              </h2>
              <BlurHighlight
                as="p"
                highlightedBits={[
                  "latency",
                  "real-time",
                  "offline",
                  "partitioned",
                  "pipeline",
                  "compliant",
                  "audit",
                  "throughput",
                  "zero-downtime",
                  "automated",
                ]}
                highlightColor="rgba(56, 189, 248, 0.2)"
                highlightTextColor="#FFFFFF"
                className="text-base sm:text-lg text-slate-200 leading-[1.7] max-w-[56ch] [text-wrap:pretty]"
              >
                {detail.challenge}
              </BlurHighlight>

              {product ? (
                <div className="pt-2">
                  <Link
                    href={`/products/${product.slug}`}
                    className="group inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-white text-slate-950 hover:bg-blue-50 hover:text-[#2563EB] text-sm font-semibold transition-colors"
                  >
                    <span>Explore {product.name} platform</span>
                    <ArrowUpRight
                      className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              ) : pillar ? (
                <div className="pt-3 border-t border-white/15 text-sm sm:text-base text-slate-200 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-blue-400 shrink-0" aria-hidden="true" />
                  <span>Delivered under {pillar.title}</span>
                </div>
              ) : null}
            </div>

            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-2xl sm:text-3xl font-medium text-white tracking-tight">
                  {product ? "Product workflows" : "System Architecture"}
                </h2>
                <span className="md:hidden inline-flex items-center gap-1.5 text-xs font-mono tracking-[0.01em] text-slate-200 shrink-0">
                  <span>Swipe</span>
                  <ArrowRight className="w-3.5 h-3.5 text-blue-400" aria-hidden="true" />
                </span>
              </div>

              <div className="flex md:grid overflow-x-auto md:overflow-visible snap-x md:snap-none snap-mandatory scroll-px-6 sm:scroll-px-10 md:grid-cols-2 gap-4 -mx-6 px-6 sm:-mx-10 sm:px-10 md:mx-0 md:px-0 pb-2 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {detail.solutionArchitecture.map((step) => (
                  <div
                    key={step}
                    className="w-[84vw] max-w-[330px] md:w-auto md:max-w-none shrink-0 snap-start rounded-[20px] border border-white/15 bg-white/[0.04] p-5 sm:p-6 flex flex-col gap-3.5 hover:border-blue-400/45 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/35 text-blue-300 flex items-center justify-center shrink-0">
                      <Check className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <p className="text-sm sm:text-base text-slate-200 leading-[1.65] [text-wrap:pretty]">
                      {step}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 3. OUTCOME CHECKLIST & RELATED SERVICE PILLAR */}
        <section className="py-12 sm:py-20 lg:py-24 bg-transparent border-b border-slate-200/70">
          <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
            <div className="lg:col-span-7 space-y-6">
              <h2 className="font-display text-2xl sm:text-4xl font-medium text-slate-950 tracking-tight">
                {product ? "Evaluate the product" : "Production Outcomes & Stack"}
              </h2>

              <ul className="divide-y divide-slate-200 border-y border-slate-200">
                {detail.outcomes.map((out) => (
                  <li
                    key={out}
                    className="py-4 flex items-start gap-3 text-base sm:text-[17px] text-slate-800 font-medium"
                  >
                    <Check
                      className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{out}</span>
                  </li>
                ))}
              </ul>

              {project.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs font-mono px-3 py-1.5 rounded-full bg-[#F8FAFC] border border-slate-200 text-slate-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              {product ? (
                <div className="rounded-[24px] bg-[#F8FAFC] border border-slate-200/90 p-6 sm:p-8 space-y-5">
                  <div className="space-y-2">
                    <p className="text-xs font-medium tracking-[0.01em] text-[#2563EB]">
                      Product Suite
                    </p>
                    <h3 className="font-display text-2xl font-medium text-slate-950 tracking-tight">
                      {product.name} — {product.category}
                    </h3>
                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                      {product.description}
                    </p>
                  </div>
                  <Link
                    href={`/products/${product.slug}`}
                    className="group inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-slate-950 hover:bg-[#2563EB] text-white text-sm font-semibold transition-colors"
                  >
                    <span>
                      Explore {product.name} features and request a walkthrough
                    </span>
                    <ArrowRight
                      className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              ) : pillar ? (
                <div className="rounded-[24px] bg-[#F8FAFC] border border-slate-200/90 p-6 sm:p-8 space-y-5">
                  <div className="space-y-2">
                    <p className="text-xs font-medium tracking-[0.01em] text-[#2563EB]">
                      Related Service Pillar
                    </p>
                    <h3 className="font-display text-2xl font-medium text-slate-950 tracking-tight">
                      {pillar.title}
                    </h3>
                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                      {pillar.seoDescription}
                    </p>
                  </div>

                  {pillar.deliverables.length > 0 && (
                    <ul className="space-y-2.5 pt-4 border-t border-slate-200/80 text-sm text-slate-700">
                      {pillar.deliverables.slice(0, 3).map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <Check
                            className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="pt-2">
                    <Button
                      href={`/services/${pillar.slug}`}
                      variant="outline"
                      size="md"
                    >
                      Explore {pillar.title} practice
                    </Button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </section>

        {/* 4. NEXT / PREVIOUS CASE STUDY CARDS */}
        {((prevProject && getCaseStudySlug(prevProject) !== detail.slug) ||
          (nextProject && getCaseStudySlug(nextProject) !== detail.slug)) && (
          <section className="py-12 sm:py-16 bg-[#F7F8FA]/70 border-b border-slate-200/70">
            <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-6">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-xl sm:text-2xl font-medium text-slate-950 tracking-tight">
                  More Case Studies
                </h2>
                <Link
                  href="/work"
                  className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-slate-900 hover:text-[#2563EB] underline underline-offset-4 decoration-slate-300 hover:decoration-[#2563EB] transition-colors"
                >
                  <span>All work</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
                {prevProject && getCaseStudySlug(prevProject) !== detail.slug ? (
                  <Link
                    href={`/work/${getCaseStudySlug(prevProject)}`}
                    className="group rounded-[22px] bg-white border border-slate-200/90 hover:border-blue-300 p-4 sm:p-5 flex items-center gap-4 sm:gap-5 transition-colors duration-200"
                  >
                    <div className="w-24 sm:w-32 shrink-0 overflow-hidden rounded-xl">
                      <ShowcaseImage
                        src={prevProject.image}
                        alt={prevProject.title}
                        ratio="16/10"
                        className="rounded-xl"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                        <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Previous</span>
                      </span>
                      <h3 className="font-display text-base sm:text-lg font-semibold text-slate-950 group-hover:text-[#2563EB] transition-colors line-clamp-1">
                        {prevProject.title}
                      </h3>
                      <p className="text-xs text-slate-600 truncate">
                        {prevProject.metrics}
                      </p>
                    </div>
                  </Link>
                ) : (
                  <div className="hidden md:block" />
                )}

                {nextProject && getCaseStudySlug(nextProject) !== detail.slug ? (
                  <Link
                    href={`/work/${getCaseStudySlug(nextProject)}`}
                    className="group rounded-[22px] bg-white border border-slate-200/90 hover:border-blue-300 p-4 sm:p-5 flex items-center gap-4 sm:gap-5 transition-colors duration-200"
                  >
                    <div className="min-w-0 flex-1 space-y-1 sm:text-right">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] sm:justify-end">
                        <span>Next</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </span>
                      <h3 className="font-display text-base sm:text-lg font-semibold text-slate-950 group-hover:text-[#2563EB] transition-colors line-clamp-1">
                        {nextProject.title}
                      </h3>
                      <p className="text-xs text-slate-600 truncate">
                        {nextProject.metrics}
                      </p>
                    </div>
                    <div className="w-24 sm:w-32 shrink-0 overflow-hidden rounded-xl">
                      <ShowcaseImage
                        src={nextProject.image}
                        alt={nextProject.title}
                        ratio="16/10"
                        className="rounded-xl"
                      />
                    </div>
                  </Link>
                ) : null}
              </div>
            </div>
          </section>
        )}

        <CTABanner
          title="Planning a similar architecture build?"
          subtitle="Tell us what your engineering team is building or migrating. We reply the same day."
          buttonText="Talk to an engineering lead"
          buttonHref="/contact"
        />
      </div>
    </>
  );
}
