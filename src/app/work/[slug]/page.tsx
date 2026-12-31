import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import { notFound } from "next/navigation";

export const instant = false;
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";

import JsonLd from "@/components/seo/JsonLd";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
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
        timelineLabel: "Product overview",
      }
    : getCaseStudyDetail(project);
  const pillar = getServicePillarBySlug(detail.pillarSlug);
  const prevProject = projects[(idx - 1 + projects.length) % projects.length];
  const nextProject = projects[(idx + 1) % projects.length];
  const categoryLabel =
    CATEGORY_LABELS[project.category] ?? project.category.toUpperCase();
  const hasPrev = Boolean(prevProject && getCaseStudySlug(prevProject) !== detail.slug);
  const hasNext = Boolean(nextProject && getCaseStudySlug(nextProject) !== detail.slug);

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

      <div className="min-h-screen w-full bg-white text-slate-950 overflow-x-clip">
        {/* 1. Bold Light Hero */}
        <section className="pt-28 pb-12 sm:pt-36 sm:pb-16 border-b border-slate-200">
          <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-8">
            <Breadcrumbs
              items={[
                { name: "Home", href: "/" },
                { name: "Work", href: "/work" },
                { name: project.title },
              ]}
            />

            <div className="space-y-4 max-w-5xl">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-mono text-slate-500">
                <span className="text-blue-700">{categoryLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{detail.timelineLabel}</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-7xl font-semibold tracking-tight text-slate-950 leading-[1.02] [text-wrap:balance]">
                {project.title}
              </h1>

              <p className="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-3xl [text-wrap:pretty]">
                {project.description}
              </p>
            </div>

            <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
              <div className="space-y-1">
                <p className="text-xs font-mono text-slate-500">Outcome</p>
                <p className="font-display text-xl sm:text-2xl font-medium text-slate-950">
                  {project.metrics}
                </p>
              </div>
              <Button href="/contact" variant="primary" size="md" className="shrink-0">
                Scope a similar build
              </Button>
            </div>

            <div className="pt-2">
              <div className="relative w-full aspect-[16/9] sm:aspect-[21/9] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80">
                <Image
                  src={project.image}
                  alt={`${project.title} — ${project.metrics}`}
                  fill
                  priority
                  sizes="(max-width: 1360px) 100vw, 1360px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 2. Dark Challenge & Architecture Rows */}
        <section
          aria-label="Engineering challenge and system architecture"
          className="bg-slate-950 text-white py-14 sm:py-24"
        >
          <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
              <h2 className="lg:col-span-4 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white">
                {product ? "Who it serves" : "The problem"}
              </h2>
              <p className="lg:col-span-8 text-lg sm:text-xl text-slate-300 leading-[1.65] [text-wrap:pretty]">
                {detail.challenge}
              </p>
            </div>

            {detail.solutionArchitecture.length > 0 && (
              <div className="pt-12 border-t border-white/12 space-y-6">
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white">
                  {product ? "Product workflows" : "How we built it"}
                </h2>
                <div className="divide-y divide-white/12 border-y border-white/12">
                  {detail.solutionArchitecture.map((step, i) => (
                    <div
                      key={step}
                      className="py-6 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 items-baseline"
                    >
                      <span className="md:col-span-1 font-mono text-xs text-blue-400 tabular-nums">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <p className="md:col-span-11 text-base sm:text-lg text-slate-200 leading-relaxed [text-wrap:pretty]">
                        {step}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 3. White Outcomes, Stack & Related Practice */}
        <section className="bg-white text-slate-950 py-14 sm:py-24">
          <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-7 space-y-6">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950">
                {product ? "Demo checklist" : "Outcomes"}
              </h2>
              <ul className="divide-y divide-slate-200 border-y border-slate-200">
                {detail.outcomes.map((out, i) => (
                  <li key={out} className="py-4 flex items-baseline gap-4 text-base sm:text-lg text-slate-800">
                    <span className="font-mono text-xs text-blue-700 tabular-nums shrink-0">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span>{out}</span>
                  </li>
                ))}
              </ul>
              {project.tags.length > 0 && (
                <p className="text-xs sm:text-sm font-mono text-slate-500 pt-1">
                  Stack: {project.tags.join(" · ")}
                </p>
              )}
            </div>

            <div className="lg:col-span-5 lg:border-l lg:border-slate-200 lg:pl-12 space-y-5">
              {product ? (
                <>
                  <p className="text-xs font-mono text-blue-700">Product</p>
                  <h3 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950">
                    {product.name}
                  </h3>
                  <p className="text-base text-slate-600 leading-relaxed">
                    {product.description}
                  </p>
                  <Link
                    href={`/products/${product.slug}`}
                    className="inline-flex items-center gap-2 text-sm sm:text-base font-medium text-slate-950 border-b border-slate-300 pb-1 hover:text-blue-700 hover:border-blue-700 transition-colors"
                  >
                    <span>Explore {product.name}</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </Link>
                </>
              ) : pillar ? (
                <>
                  <p className="text-xs font-mono text-blue-700">Service</p>
                  <h3 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950">
                    {pillar.title}
                  </h3>
                  <p className="text-base text-slate-600 leading-relaxed">
                    {pillar.seoDescription}
                  </p>
                  <Link
                    href={`/services/${pillar.slug}`}
                    className="inline-flex items-center gap-2 text-sm sm:text-base font-medium text-slate-950 border-b border-slate-300 pb-1 hover:text-blue-700 hover:border-blue-700 transition-colors"
                  >
                    <span>Explore {pillar.shortName}</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </Link>
                </>
              ) : null}
            </div>
          </div>
        </section>

        {/* 4. Minimal Previous / Next Case Study Rows */}
        {(hasPrev || hasNext) && (
          <section className="bg-white text-slate-950 py-14 sm:py-16 border-t border-slate-200">
            <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-6">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <h2 className="text-xs font-mono text-slate-500">More work</h2>
                <Link
                  href="/work"
                  className="text-sm font-medium text-slate-900 hover:text-blue-700"
                >
                  All case studies
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {hasPrev ? (
                  <Link
                    href={`/work/${getCaseStudySlug(prevProject)}`}
                    className="group space-y-1.5"
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-500">
                      <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Previous</span>
                    </span>
                    <h3 className="font-display text-2xl font-semibold text-slate-950 group-hover:text-blue-700 transition-colors">
                      {prevProject.title}
                    </h3>
                  </Link>
                ) : (
                  <div className="hidden md:block" />
                )}

                {hasNext && (
                  <Link
                    href={`/work/${getCaseStudySlug(nextProject)}`}
                    className="group space-y-1.5 md:text-right"
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-500 md:justify-end">
                      <span>Next</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <h3 className="font-display text-2xl font-semibold text-slate-950 group-hover:text-blue-700 transition-colors">
                      {nextProject.title}
                    </h3>
                  </Link>
                )}
              </div>
            </div>
          </section>
        )}
      </div>
    </>
  );
}
