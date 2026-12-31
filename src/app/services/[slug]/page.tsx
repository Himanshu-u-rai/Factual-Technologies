import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import JsonLd from "@/components/seo/JsonLd";
import {
  ServicePillarFaqAndSiblingBand,
  ServicePillarUpperShowcase,
} from "@/components/services/ServicePillarDetailView";
import { getPublicSiteContent } from "@/lib/server/public-content";
import { loadPublishedArticles } from "@/lib/server/articles";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
  buildServicePillarJsonLd,
} from "@/lib/seo";
import {
  SERVICE_PILLARS,
  type ServicePillarSpec,
  getCaseStudySlug,
} from "@/lib/seo-pillars";

export const instant = false;

export function generateStaticParams() {
  return SERVICE_PILLARS.map((pillar) => ({ slug: pillar.slug }));
}

async function loadActiveServicePillars(): Promise<readonly ServicePillarSpec[]> {
  if (!process.env.DATABASE_URL) return SERVICE_PILLARS;
  const content = await getPublicSiteContent();
  return (content.servicePillars ?? SERVICE_PILLARS).filter(
    (p) => !("enabled" in p && p.enabled === false)
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pillars = await loadActiveServicePillars();
  const pillar = pillars.find((p) => p.slug === slug);
  if (!pillar) {
    return buildPageMetadata({
      title: "Engineering Service Not Found",
      description: "Explore Factual Technologies software, cloud, and AI engineering services.",
      path: "/services",
    });
  }

  return buildPageMetadata({
    title: pillar.seoTitle,
    description: pillar.seoDescription,
    path: `/services/${pillar.slug}`,
    keywords: pillar.keywords,
  });
}

async function RelatedPillarWork({ pillar }: { pillar: ServicePillarSpec }) {
  const [content, articles] = await Promise.all([
    getPublicSiteContent(),
    loadPublishedArticles(),
  ]);
  const relatedProjects = content.projects.filter((p) =>
    pillar.relatedCaseStudySlugs.includes(getCaseStudySlug(p))
  );
  const relatedArticles = articles.filter((a) =>
    pillar.relatedArticleSlugs.includes(a.slug)
  );

  if (relatedProjects.length === 0 && relatedArticles.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Representative case studies and engineering guides"
      className="py-12 sm:py-24 bg-[#F7F8FA]/70 text-slate-950 border-b border-slate-200/70 overflow-x-clip"
    >
      <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-12 sm:space-y-16">
        {relatedProjects.length > 0 && (
          <div className="space-y-6 sm:space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950 leading-[1.12]">
                  Representative Case Studies
                </h2>
                <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
                  {`Production builds delivered under our ${pillar.title} practice.`}
                </p>
              </div>
              <Link
                href="/work"
                className="group inline-flex items-center gap-1.5 self-start sm:self-auto text-sm font-semibold text-slate-900 hover:text-blue-600 transition-colors"
              >
                <span>View all case studies</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>

            <div className="flex md:grid overflow-x-auto md:overflow-visible snap-x md:snap-none snap-mandatory md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 -mx-6 px-6 sm:-mx-10 sm:px-10 md:mx-0 md:px-0 pb-2 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {relatedProjects.map((project) => {
                const projectSlug = getCaseStudySlug(project);
                return (
                  <article
                    key={projectSlug}
                    className={`${
                      relatedProjects.length === 1
                        ? "w-full"
                        : "w-[84vw] max-w-[330px] md:w-auto md:max-w-none shrink-0 snap-center"
                    } rounded-[24px] border border-slate-200/85 bg-white overflow-hidden group flex flex-col justify-between hover:border-blue-300 hover:shadow-[0_20px_48px_-24px_rgba(15,23,42,0.14)] transition-[border-color,box-shadow] duration-300`}
                  >
                    <Link
                      href={`/work/${projectSlug}`}
                      className="flex flex-col flex-1 justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-inset rounded-[24px]"
                    >
                      <div>
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 border-b border-slate-200/70">
                          <Image
                            src={project.image || "/projects/regulatory-search.jpg"}
                            alt={`${project.title} — ${project.metrics}`}
                            fill
                            sizes="(max-width: 768px) 84vw, (max-width: 1200px) 50vw, 33vw"
                            className="object-cover"
                          />
                        </div>
                        <div className="p-6 space-y-2.5">
                          <div className="text-xs sm:text-sm font-mono font-medium text-blue-600 capitalize">
                            {project.category}
                          </div>
                          <h3 className="font-display text-lg sm:text-xl font-semibold text-slate-950 group-hover:text-blue-700 transition-colors tracking-tight leading-snug">
                            {project.title}
                          </h3>
                          <p className="text-sm sm:text-base text-slate-600 leading-[1.6] line-clamp-2">
                            {project.description}
                          </p>
                        </div>
                      </div>

                      <div className="px-6 py-4 border-t border-slate-200/80 flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold">
                        <span className="text-slate-600 font-medium truncate">
                          {project.metrics}
                        </span>
                        <span className="inline-flex items-center gap-1 text-slate-950 group-hover:text-blue-600 shrink-0">
                          <span>Read breakdown</span>
                          <ArrowUpRight
                            className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                    </Link>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {relatedArticles.length > 0 && (
          <div className="space-y-6 sm:space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950 leading-[1.12]">
                  Related Engineering Guides
                </h2>
                <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
                  Architectural implementation notes from our engineering leads.
                </p>
              </div>
              <Link
                href="/blog"
                className="group inline-flex items-center gap-1.5 self-start sm:self-auto text-sm font-semibold text-slate-900 hover:text-blue-600 transition-colors"
              >
                <span>All engineering articles</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>

            <div className="flex md:grid overflow-x-auto md:overflow-visible snap-x md:snap-none snap-mandatory md:grid-cols-2 gap-4 md:gap-6 -mx-6 px-6 sm:-mx-10 sm:px-10 md:mx-0 md:px-0 pb-2 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {relatedArticles.map((article) => (
                <article
                  key={article.slug}
                  className={`${
                    relatedArticles.length === 1
                      ? "w-full"
                      : "w-[84vw] max-w-[330px] md:w-auto md:max-w-none shrink-0 snap-center"
                  } rounded-[24px] border border-slate-200/85 bg-white overflow-hidden group flex flex-col justify-between hover:border-blue-300 hover:shadow-[0_20px_48px_-24px_rgba(15,23,42,0.14)] transition-[border-color,box-shadow] duration-300`}
                >
                  <Link
                    href={`/blog/${article.slug}`}
                    className="flex flex-col flex-1 justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-inset rounded-[24px]"
                  >
                    <div>
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100 border-b border-slate-200/70">
                        <Image
                          src={article.coverImage || "/images/architecture-board.jpg"}
                          alt={article.coverImageAlt || article.title}
                          fill
                          sizes="(max-width: 768px) 84vw, 50vw"
                          className="object-cover"
                        />
                      </div>
                      <div className="p-6 space-y-2.5">
                        <div className="text-xs sm:text-sm font-mono text-slate-600">
                          {article.category} · {article.readingTimeMinutes} min read
                        </div>
                        <h3 className="font-display text-xl font-semibold text-slate-950 group-hover:text-blue-700 transition-colors tracking-tight leading-snug">
                          {article.title}
                        </h3>
                        <p className="text-sm sm:text-base text-slate-600 leading-[1.6] line-clamp-2">
                          {article.excerpt}
                        </p>
                      </div>
                    </div>

                    <div className="px-6 py-4 border-t border-slate-200/80 flex items-center justify-between text-xs sm:text-sm font-semibold text-slate-950 group-hover:text-blue-600">
                      <span>Read technical guide</span>
                      <ArrowUpRight
                        className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default async function ServicePillarPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pillars = await loadActiveServicePillars();
  const pillar = pillars.find((p) => p.slug === slug);
  if (!pillar) {
    notFound();
  }

  const siblingPillars = pillars.filter((p) => p.slug !== pillar.slug);

  return (
    <>
      <JsonLd
        id="ld-pillar-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
          { name: pillar.title, path: `/services/${pillar.slug}` },
        ])}
      />
      <JsonLd id="ld-pillar-service" data={buildServicePillarJsonLd(pillar)} />
      <JsonLd id="ld-pillar-faq" data={buildFaqJsonLd(pillar.faqs)} />

      <div className="min-h-screen bg-transparent text-slate-900 overflow-x-clip">
        <ServicePillarUpperShowcase pillar={pillar} />

        <Suspense fallback={null}>
          <RelatedPillarWork pillar={pillar} />
        </Suspense>

        <ServicePillarFaqAndSiblingBand
          pillar={pillar}
          siblingPillars={siblingPillars}
        />
      </div>
    </>
  );
}
