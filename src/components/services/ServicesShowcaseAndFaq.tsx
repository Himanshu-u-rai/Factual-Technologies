"use client";

import React, { useId, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  Search,
} from "lucide-react";
import {
  PiCloudCheckDuotone as Cloud,
  PiFolderOpenDuotone as FolderOpen,
  PiForkKnifeDuotone as Utensils,
  PiHeartbeatDuotone as HeartPulse,
  PiShoppingBagDuotone as ShoppingBag,
  PiTruckDuotone as Truck,
} from "react-icons/pi";
import FaqList from "@/components/ui/FaqList";
import Button from "@/components/ui/Button";
import ConcaveCarousel from "@/components/ui/ConcaveCarousel";
import ModalCards, { type ModalCardItem } from "@/components/ui/ModalCards";
import {
  EASE_ARCHITECTURAL,
  InfiniteSlider,
  KineticHeading,
} from "@/components/motion-primitives";
import { sanitizeSafeUrl } from "@/lib/admin-types";
import { SERVICES_COMPARISON_ROWS } from "@/lib/seo";
import { getCaseStudySlug } from "@/lib/seo-pillars";
import type {
  FAQContent,
  FaqIntroConfig,
  ProjectContent,
} from "@/lib/site-defaults";

const CATEGORY_LABELS: Record<ProjectContent["category"], string> = {
  ai: "AI & Automation",
  web: "Web Systems",
  cloud: "Cloud & DevOps",
  mobile: "Mobile & Offline Sync",
};

const FILTER_TABS = ["All", "AI", "Web", "Cloud", "Mobile"] as const;
type FilterTab = (typeof FILTER_TABS)[number];

const INDUSTRY_FLOWS: ReadonlyArray<{
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { label: "Healthcare & Clinical", Icon: HeartPulse },
  { label: "AI Knowledge Search", Icon: Search },
  { label: "Retail & Bullion ERP", Icon: ShoppingBag },
  { label: "Cloud Infrastructure", Icon: Cloud },
  { label: "Mobility & Dispatch", Icon: Truck },
  { label: "Hospitality & POS", Icon: Utensils },
];

const SPECIALIZED_TRACK_MODAL_CARDS: readonly ModalCardItem[] = [
  {
    id: "ai-workflows",
    imageUrl: "/services/ai-automation.jpg",
    subtitle: "RAG & Agents",
    badge: "Evaluation Verified",
    title: "Grounded AI Workflows",
    description:
      "Permission-scoped RAG retrieval, structured tool calls, citation verification against primary enterprise records, and automated CI regression evaluations before production rollout.",
    gradientColor: "#2563EB",
    href: "/services/ai-systems-automation",
    ctaLabel: "Explore capability",
  },
  {
    id: "cloud-migrations",
    imageUrl: "/services/cloud-infrastructure.jpg",
    subtitle: "Infra & Streaming",
    badge: "Zero-Downtime Cutover",
    title: "Zero-Downtime Cloud Migrations",
    description:
      "Partitioned Kafka event streaming, dual-write PostgreSQL cutovers with strict checksum parity, multi-region failover automation, and reproducible Terraform modules across AWS and GCP.",
    gradientColor: "#1E293B",
    href: "/services/cloud-infrastructure-data",
    ctaLabel: "Explore capability",
  },
  {
    id: "ip-ownership",
    imageUrl: "/services/custom-software.jpg",
    subtitle: "Direct Engineering",
    badge: "100% Source IP",
    title: "Full IP & Repository Ownership",
    description:
      "Senior engineers commit tested TypeScript, infrastructure configuration, and automated runbooks directly inside your private Git repositories, CI pipelines, and internal issue trackers.",
    gradientColor: "#0F172A",
    href: "/contact",
    ctaLabel: "Scope your engagement",
  },
];

/**
 * Interactive dark case study carousel paired with a filterable portfolio grid
 * and industry domain strip for `/services`.
 */
export function ServicesWorkAndFilterShowcase({
  projects,
}: {
  projects: ProjectContent[];
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const filterGroupId = useId();
  const [slideIndex, setSlideIndex] = useState(0);
  const [activeFilter, setActiveFilter] = useState<FilterTab>("All");

  if (!projects || projects.length === 0) {
    return null;
  }

  const count = projects.length;
  const safeSlideIndex = ((slideIndex % count) + count) % count;
  const activeProject = projects[safeSlideIndex];
  const activeCategoryLabel =
    CATEGORY_LABELS[activeProject.category] ?? "Engineering System";
  const activeSlideKey = activeProject.id || `${activeProject.title}-${safeSlideIndex}`;
  const activeHref = `/work/${getCaseStudySlug(activeProject)}`;

  const carouselItems = projects.map((proj) => ({
    src: proj.image || "/projects/regulatory-search.jpg",
    alt: proj.title,
    title: proj.title,
    subtitle: proj.metrics,
    href: `/work/${getCaseStudySlug(proj)}`,
  }));

  const filteredProjects =
    activeFilter === "All"
      ? projects
      : projects.filter(
          (project) =>
            project.category.toLowerCase() === activeFilter.toLowerCase()
        );

  return (
    <>
      {/* PART A — Dark Interactive Case Study Carousel */}
      <section
        aria-label="Production architecture case study carousel"
        className="relative bg-[#060913] text-white py-12 sm:py-28 overflow-x-clip"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div
            className="absolute -top-24 left-1/2 -translate-x-1/2 w-[900px] max-w-[115vw] h-[440px] rounded-full opacity-80"
            style={{
              background:
                "radial-gradient(ellipse 68% 58% at 50% 45%, rgba(37, 99, 235, 0.14) 0%, rgba(79, 70, 229, 0.08) 45%, rgba(6, 9, 19, 0) 74%)",
            }}
          />
        </div>

        <div className="relative z-10 max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          <div className="text-center max-w-3xl mx-auto space-y-3 sm:space-y-4 mb-8 sm:mb-14">
            <div className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-blue-300">
              Shipped Systems
            </div>
            <KineticHeading
              text="Production Architecture in the Wild"
              highlight="in the Wild"
              tone="dark"
              as="h2"
              className="font-display text-3xl sm:text-4xl lg:text-[46px] font-semibold tracking-tight text-white leading-[1.12]"
            />
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Live platforms, compliant AI workflows, and multi-cloud streaming systems authored directly inside client repositories.
            </p>
          </div>

          <div className="w-full space-y-6">
            {/* ReactBits Pro Concave 3D Cylindrical Gallery Wall */}
            <ConcaveCarousel
              items={carouselItems}
              startIndex={safeSlideIndex}
              aspect={1.38}
              size={0.72}
              curvature={0.74}
              distance={2.5}
              captions={false}
              controls
              draggable
              ariaLabel="Production architecture concave case study gallery"
              onIndexChange={(idx) => setSlideIndex(idx)}
            />

            <div className="rounded-[24px] border border-white/15 bg-slate-900/90 overflow-hidden shadow-[0_32px_90px_-24px_rgba(0,0,0,0.85)]">
              <div className="p-6 sm:p-8 bg-slate-950/95">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeSlideKey}
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
                    transition={{
                      duration: prefersReduced ? 0 : 0.26,
                      ease: EASE_ARCHITECTURAL,
                    }}
                    className="flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                  >
                    <div className="flex items-stretch gap-4 min-w-0">
                      <span
                        aria-hidden="true"
                        className="w-1 rounded-full bg-blue-500 shrink-0"
                      />
                      <div className="space-y-1.5 min-w-0">
                        <div className="text-xs font-semibold text-blue-400">
                          {activeCategoryLabel}
                        </div>
                        <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-white">
                          {activeProject.title}
                        </h3>
                        <p className="text-sm text-slate-300 leading-relaxed max-w-2xl line-clamp-2">
                          {activeProject.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row sm:items-center lg:items-end xl:items-center gap-4 shrink-0">
                      <div className="text-left sm:text-right">
                        <div className="text-xs font-medium text-slate-400">
                          Delivered outcome
                        </div>
                        <div className="font-display text-base sm:text-lg font-semibold text-white tracking-tight">
                          {activeProject.metrics}
                        </div>
                      </div>

                      <Link
                        href={activeHref}
                        className="group inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-white text-slate-950 hover:bg-blue-50 hover:text-blue-700 text-sm font-semibold transition-colors duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                      >
                        <span>Read case study</span>
                        <ArrowUpRight
                          className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {count > 1 && (
              <div className="flex items-center justify-center gap-2">
                {projects.map((project, idx) => {
                  const isActive = idx === safeSlideIndex;
                  return (
                    <button
                      key={project.id || `${project.title}-${idx}`}
                      type="button"
                      onClick={() => setSlideIndex(idx)}
                      aria-label={`Show case study ${idx + 1}: ${project.title}`}
                      aria-current={isActive ? "true" : undefined}
                      className="p-2 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded-full"
                    >
                      <span
                        className={`block h-2 rounded-full transition-[width,background-color] duration-300 ${
                          isActive
                            ? "w-7 bg-blue-400"
                            : "w-2 bg-white/30 hover:bg-white/55"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* PART B — Filterable Portfolio & Industry Flows */}
      <section
        aria-label="Filterable portfolio and industries served"
        className="bg-transparent text-slate-950 py-12 sm:py-26 border-b border-slate-200/70 overflow-x-clip"
      >
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-7 sm:space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-5 max-w-2xl">
              <KineticHeading
                text="Explore Delivery Across Domains"
                highlight="Across Domains"
                tone="light"
                as="h2"
                className="font-display text-3xl sm:text-4xl lg:text-[44px] font-semibold tracking-tight text-slate-950 leading-[1.12]"
              />
              <div>
                <Button
                  href="/work"
                  variant="primary"
                  size="sm"
                  icon={
                    <ArrowUpRight
                      className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  }
                >
                  View all case studies
                </Button>
              </div>
            </div>

            <div
              role="tablist"
              aria-label="Filter engagements by domain"
              className="inline-flex flex-wrap items-center gap-1 rounded-full bg-slate-100 p-1.5 border border-slate-200/80 self-start lg:self-end"
            >
              {FILTER_TABS.map((tab) => {
                const isActive = activeFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveFilter(tab)}
                    className={`relative px-4 sm:px-5 py-2 min-h-[44px] rounded-full text-xs sm:text-sm font-semibold transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      isActive
                        ? "text-white"
                        : "text-slate-600 hover:text-slate-950"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={
                          prefersReduced
                            ? undefined
                            : `svc-portfolio-filter-${filterGroupId}`
                        }
                        transition={{
                          duration: prefersReduced ? 0 : 0.26,
                          ease: EASE_ARCHITECTURAL,
                        }}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-slate-950"
                      />
                    )}
                    <span className="relative z-10">{tab}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Continuous subtle industry focus rail */}
          <div className="relative">
            {prefersReduced ? (
              <div className="flex flex-wrap items-center gap-2.5 py-2">
                {INDUSTRY_FLOWS.map(({ label, Icon }) => (
                  <span
                    key={label}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-50 border border-slate-200/80 text-xs sm:text-sm font-medium text-slate-700"
                  >
                    <Icon className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
                    <span>{label}</span>
                  </span>
                ))}
              </div>
            ) : (
              <div className="relative overflow-hidden">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-white/80 to-transparent z-10"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-white/80 to-transparent z-10"
                />
                <InfiniteSlider gap={14} speed={26} speedOnHover={10}>
                  {INDUSTRY_FLOWS.map(({ label, Icon }) => (
                    <span
                      key={label}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-50 border border-slate-200/80 text-xs sm:text-sm font-medium text-slate-700 whitespace-nowrap select-none"
                    >
                      <Icon className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
                      <span>{label}</span>
                    </span>
                  ))}
                </InfiniteSlider>
              </div>
            )}
          </div>

          {/* 3-Column Framer Motion Layout Grid */}
          {filteredProjects.length === 0 ? (
            <div className="rounded-[24px] bg-slate-50 border border-slate-200/80 p-10 text-center space-y-4">
              <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 text-slate-700 flex items-center justify-center mx-auto">
                <FolderOpen className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-xl font-semibold text-slate-950">
                  No case studies listed under {activeFilter}
                </h3>
                <p className="text-sm text-slate-600">
                  Reset the filter to inspect all shipped systems across our engineering practices.
                </p>
              </div>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setActiveFilter("All")}
              >
                Show all case studies
              </Button>
            </div>
          ) : (
            <motion.div
              layout
              className="flex md:grid overflow-x-auto md:overflow-visible snap-x md:snap-none snap-mandatory md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 -mx-6 px-6 sm:-mx-10 sm:px-10 md:mx-0 md:px-0 pb-2 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              <AnimatePresence mode="popLayout">
                {filteredProjects.map((project) => {
                  const href = `/work/${getCaseStudySlug(project)}`;
                  const categoryLabel =
                    CATEGORY_LABELS[project.category] ?? "Engineering";
                  return (
                    <motion.article
                      layout={!prefersReduced}
                      key={project.id || project.title}
                      initial={
                        prefersReduced
                          ? { opacity: 1 }
                          : { opacity: 0, scale: 0.96, y: 12 }
                      }
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={
                        prefersReduced
                          ? { opacity: 1 }
                          : { opacity: 0, scale: 0.96, y: -8 }
                      }
                      transition={{
                        duration: prefersReduced ? 0 : 0.28,
                        ease: EASE_ARCHITECTURAL,
                      }}
                      className="w-[84vw] max-w-[330px] md:w-auto md:max-w-none shrink-0 snap-center bg-slate-50 border border-slate-200/80 rounded-[24px] overflow-hidden group flex flex-col hover:border-slate-300 hover:bg-white hover:shadow-[0_14px_34px_-22px_rgba(15,23,42,0.14)] transition-[background-color,border-color,box-shadow] duration-200"
                    >
                      <Link
                        href={href}
                        className="flex flex-col flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-inset rounded-[24px]"
                      >
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                          <Image
                            src={project.image || "/projects/regulatory-search.jpg"}
                            alt={project.title}
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                            className="object-cover"
                          />
                        </div>

                        <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                          <div className="space-y-2">
                            <div className="text-xs font-semibold text-blue-600">
                              {categoryLabel}
                            </div>
                            <h3 className="font-display text-lg sm:text-xl font-semibold tracking-tight text-slate-950 group-hover:text-blue-700 transition-colors leading-snug">
                              {project.title}
                            </h3>
                            <p className="text-sm sm:text-base text-slate-600 leading-relaxed line-clamp-2">
                              {project.description}
                            </p>
                          </div>

                          <div className="space-y-4">
                            {project.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {project.tags.slice(0, 3).map((tag) => (
                                  <span
                                    key={tag}
                                    className="px-2.5 py-1 rounded-full bg-white border border-slate-200/80 text-xs font-medium text-slate-700"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            )}

                            <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between gap-3">
                              <span className="text-xs sm:text-sm font-medium text-slate-600 truncate">
                                {project.metrics}
                              </span>
                              <span className="inline-flex items-center gap-1 text-sm font-semibold text-slate-950 group-hover:text-blue-600 shrink-0">
                                <span>Case study</span>
                                <ArrowUpRight
                                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                  aria-hidden="true"
                                />
                              </span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </section>
    </>
  );
}

/**
 * Engagement comparison matrix paired with the dark obsidian specialized
 * engineering capabilities strip for `/services`.
 */
export function ComparisonAndSpecialties() {
  return (
    <>
      {/* PART A — Comparison Matrix */}
      <section
        id="comparison"
        aria-label="Engineering engagement comparison"
        className="bg-[#F7F8FA]/70 text-slate-950 py-12 sm:py-26"
      >
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          <div className="max-w-3xl space-y-3 mb-10 sm:mb-12">
            <KineticHeading
              text="How Embedded Engineering Compares"
              highlight="Compares"
              tone="light"
              as="h2"
              className="font-display text-3xl sm:text-4xl lg:text-[44px] font-semibold tracking-tight text-slate-950 leading-[1.12]"
            />
            <p className="text-base text-slate-600 max-w-2xl leading-relaxed">
              Practical trade-offs between working with our senior engineering pods, traditional agencies, or building exclusively through slow hiring cycles.
            </p>
          </div>

          <div className="overflow-x-auto rounded-[24px] border border-slate-200/90 bg-white shadow-[0_20px_54px_-28px_rgba(15,23,42,0.12)]">
            <table className="w-full min-w-[740px] text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200">
                  <th
                    scope="col"
                    className="py-5 px-6 text-xs sm:text-sm font-medium tracking-[0.01em] text-slate-600 bg-slate-50/70"
                  >
                    Dimension
                  </th>
                  <th
                    scope="col"
                    className="py-5 px-6 text-xs sm:text-sm font-semibold tracking-[0.01em] text-blue-700 bg-blue-50/75 border-x border-blue-100 border-t-2 border-t-blue-600"
                  >
                    <span className="inline-flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="w-2 h-2 rounded-full bg-blue-600 shrink-0"
                      />
                      <span>Factual Technologies</span>
                    </span>
                  </th>
                  <th
                    scope="col"
                    className="py-5 px-6 text-xs sm:text-sm font-medium tracking-[0.01em] text-slate-600 bg-slate-50/70"
                  >
                    Traditional Agency
                  </th>
                  <th
                    scope="col"
                    className="py-5 px-6 text-xs sm:text-sm font-medium tracking-[0.01em] text-slate-600 bg-slate-50/70"
                  >
                    In-House Hiring Only
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm sm:text-base">
                {SERVICES_COMPARISON_ROWS.map((row) => (
                  <tr
                    key={row.dimension}
                    className="align-top transition-colors hover:bg-slate-50/50"
                  >
                    <th
                      scope="row"
                      className="py-5 px-6 font-display text-base font-semibold text-slate-950 whitespace-nowrap"
                    >
                      {row.dimension}
                    </th>
                    <td className="py-5 px-6 font-medium text-slate-950 leading-[1.6] bg-blue-50/45 border-x border-blue-100">
                      <div className="flex items-start gap-2.5">
                        <Check
                          className="w-4 h-4 text-blue-600 shrink-0 mt-1"
                          aria-hidden="true"
                        />
                        <span>{row.factual}</span>
                      </div>
                    </td>
                    <td className="py-5 px-6 text-slate-600 leading-[1.6]">
                      {row.agency}
                    </td>
                    <td className="py-5 px-6 text-slate-600 leading-[1.6]">
                      {row.inHouse}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* PART B — Obsidian Specialized Engineering Focus */}
      <section
        aria-label="Specialized engineering tracks"
        className="relative bg-[#050814] text-white py-12 sm:py-26 overflow-x-clip"
      >
        <div className="relative z-10 max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-8 sm:mb-16">
            <KineticHeading
              text="Specialized Engineering Tracks"
              highlight="Engineering Tracks"
              tone="dark"
              as="h2"
              className="font-display text-3xl sm:text-4xl lg:text-[44px] font-semibold tracking-tight text-white leading-[1.12]"
            />
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl mx-auto">
              Targeted systems capabilities delivered directly inside your repositories with full source ownership.
            </p>
          </div>

          <ModalCards
            cards={[...SPECIALIZED_TRACK_MODAL_CARDS]}
            animationVariant="scale"
            animationSpeed="normal"
            springStiffness={280}
            springDamping={34}
            theme="dark"
            radius={22}
            inset={4}
            aspectRatio="4 / 3"
            modalMaxWidth={768}
            imageHeight={384}
            perCardColors
            gradientPosition="top"
            closeOnBackdropClick
            closeOnEscape
            showCloseButton
          />
        </div>
      </section>
    </>
  );
}

/**
 * Sticky 2-column FAQ and Intro Call showcase for `/services`.
 * Returns `null` when `faqs` is empty so intentionally cleared CMS pages render zero default FAQs.
 */
export function ServicesFaqAndIntro({
  faqs,
  intro,
}: {
  faqs: FAQContent[];
  intro?: FaqIntroConfig;
}) {
  if (!faqs || faqs.length === 0) {
    return null;
  }

  const headline = intro?.headline || "Got Questions? We've Got Answers";
  const highlight = intro?.gradientHighlight || "We've Got Answers";
  const subtitle =
    intro?.subtitle ||
    "Straight answers about source ownership, security practices, and team integration.";
  const showIntroCard = intro?.showIntroCard !== false;
  const cardEyebrow = intro?.cardEyebrow || "Let's Talk";
  const cardTitle = intro?.cardTitle || "Book an Intro Call";
  const cardRole =
    intro?.cardRole || "Engineering Lead · Factual Technologies";
  const ctaHref = sanitizeSafeUrl(intro?.ctaHref, "/contact");

  return (
    <section
      id="faq"
      aria-label="Services frequently asked questions"
      className="py-12 sm:py-28 bg-transparent text-slate-950 overflow-x-clip"
    >
      <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
          <div className="space-y-3">
            <KineticHeading
              text={headline}
              highlight={highlight}
              tone="light"
              as="h2"
              className="font-display text-3xl sm:text-4xl lg:text-[44px] font-semibold tracking-tight text-slate-950 leading-[1.12]"
            />
            {subtitle && (
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                {subtitle}
              </p>
            )}
          </div>

          {showIntroCard && (
            <Link
              href={ctaHref}
              className="group block rounded-[22px] bg-slate-50/90 hover:bg-white border border-slate-200/90 hover:border-slate-300 p-4 shadow-[0_8px_24px_-16px_rgba(15,23,42,0.14)] hover:shadow-[0_14px_34px_-18px_rgba(15,23,42,0.18)] transition-[background-color,border-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-slate-900 border border-slate-200/80 shrink-0">
                    <Image
                      src="/images/engineering-pair.jpg"
                      alt="Factual Technologies engineering leads pairing on system architecture"
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    {cardEyebrow && (
                      <div className="text-xs font-semibold text-blue-600">
                        {cardEyebrow}
                      </div>
                    )}
                    <div className="font-display text-lg font-semibold tracking-tight text-slate-950 truncate">
                      {cardTitle}
                    </div>
                    {cardRole && (
                      <div className="text-xs text-slate-500 truncate mt-0.5">
                        {cardRole}
                      </div>
                    )}
                  </div>
                </div>

                <div className="w-10 h-10 rounded-full bg-white border border-slate-200 group-hover:bg-blue-600 group-hover:border-blue-600 group-hover:text-white text-slate-700 flex items-center justify-center transition-colors duration-200 shrink-0">
                  <ArrowUpRight
                    className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </Link>
          )}
        </div>

        <div className="lg:col-span-7">
          <FaqList faqs={faqs} surface="flat" defaultOpenFirst />
        </div>
      </div>
    </section>
  );
}
