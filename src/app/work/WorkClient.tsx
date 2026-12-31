'use client';

import React, { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import Button from '@/components/ui/Button';
import { getCaseStudySlug } from '@/lib/seo-pillars';
import type { ProjectContent } from '@/lib/site-defaults';
import { useSiteContent } from '@/lib/site-store';

const filterTabs = ['All', 'AI', 'Web', 'Cloud', 'Mobile'] as const;
type FilterTab = (typeof filterTabs)[number];

const CATEGORY_LABELS: Record<ProjectContent['category'], string> = {
  ai: 'AI & Automation',
  web: 'Web Systems',
  cloud: 'Cloud & DevOps',
  mobile: 'Mobile & Offline Sync',
};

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
  const searchString = useSyncExternalStore(
    subscribePopstate,
    getClientSearch,
    getServerSearch
  );
  const [selectedFilter, setSelectedFilter] = useState<FilterTab | null>(null);

  const queryParam = new URLSearchParams(searchString)
    .get('category')
    ?.trim()
    .toLowerCase();
  const queryFilter = filterTabs.find((tab) => tab.toLowerCase() === queryParam);
  const activeFilter: FilterTab = selectedFilter ?? queryFilter ?? 'All';

  const workPage = content.workPage || {
    heroBadge: '',
    heroTitle: 'Selected Work',
    heroSubtitle:
      'Production web platforms, cloud migrations, and internal AI systems shipped alongside client teams.',
  };

  const heroTitle = workPage.heroTitle?.trim() || 'Selected Work';
  const heroSubtitle =
    workPage.heroSubtitle?.trim() ||
    'Production web platforms, cloud migrations, and internal AI systems shipped alongside client teams.';

  const projectList = content.projects;
  const filteredProjects = projectList.filter((project) => {
    if (activeFilter === 'All') return true;
    return project.category.toLowerCase() === activeFilter.toLowerCase();
  });

  return (
    <div className="min-h-screen w-full bg-white text-slate-950 overflow-x-clip">
      {/* Bold Full-Bleed Light Hero & Inline Category Tabs */}
      <section className="pt-28 pb-0 sm:pt-36 lg:pt-40 border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-8 sm:space-y-10">
          <Breadcrumbs
            items={[
              { name: 'Home', href: '/' },
              { name: 'Work' },
            ]}
          />

          <div className="space-y-5 max-w-5xl">
            <h1 className="font-display text-5xl sm:text-6xl lg:text-[84px] font-semibold tracking-tight text-slate-950 leading-[0.98] [text-wrap:balance]">
              {heroTitle}
            </h1>
            <p className="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-2xl [text-wrap:pretty]">
              {heroSubtitle}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-2">
            <div
              role="tablist"
              aria-label="Filter case studies by category"
              className="flex items-center gap-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {filterTabs.map((tab) => {
                const isActive = activeFilter === tab;
                const count =
                  tab === 'All'
                    ? projectList.length
                    : projectList.filter((p) => p.category.toLowerCase() === tab.toLowerCase())
                        .length;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedFilter(tab)}
                    className={`pb-4 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer [touch-action:manipulation] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-t ${
                      isActive
                        ? 'border-slate-950 text-slate-950'
                        : 'border-transparent text-slate-500 hover:text-slate-950 hover:border-slate-300'
                    }`}
                  >
                    <span>{tab}</span>
                    <span className="ml-1.5 font-mono text-xs text-slate-400 tabular-nums">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <span className="hidden sm:inline pb-4 text-xs font-mono text-slate-500 tabular-nums shrink-0">
              {filteredProjects.length} {filteredProjects.length === 1 ? 'project' : 'projects'}
            </span>
          </div>
        </div>
      </section>

      {/* Open Full-Width Editorial Case Study Index (Dark Band, Zero Cards) */}
      <section aria-label="Case studies" className="w-full bg-slate-950 text-white">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          {filteredProjects.length === 0 ? (
            <div className="py-20 space-y-5 max-w-lg">
              <h2 className="font-display text-3xl font-semibold text-white">
                No projects under {activeFilter}
              </h2>
              <p className="text-base text-slate-400">
                Reset the filter to view all published engagements.
              </p>
              <Button variant="inverted" size="md" onClick={() => setSelectedFilter('All')}>
                Show all projects
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-white/12">
              {filteredProjects.map((project, idx) => {
                const slug = getCaseStudySlug(project);
                const href = `/work/${slug}`;
                const rowKey = (project as { id?: string }).id || slug || project.title;
                const categoryLabel = CATEGORY_LABELS[project.category] ?? 'Engineering';

                return (
                  <article
                    key={rowKey}
                    className="group py-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center"
                  >
                    <Link
                      href={href}
                      tabIndex={-1}
                      aria-hidden="true"
                      className={`lg:col-span-6 block relative w-full aspect-[16/10] overflow-hidden rounded-xl bg-slate-900 ${
                        idx % 2 === 1 ? 'lg:order-2' : ''
                      }`}
                    >
                      <Image
                        src={project.image}
                        alt={`${project.title} — ${project.metrics}`}
                        fill
                        priority={idx === 0}
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                      />
                    </Link>

                    <div
                      className={`lg:col-span-6 space-y-5 min-w-0 ${
                        idx % 2 === 1 ? 'lg:order-1' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
                        <span className="tabular-nums">{String(idx + 1).padStart(2, '0')}</span>
                        <span aria-hidden="true">·</span>
                        <span>{categoryLabel}</span>
                      </div>

                      <h2 className="font-display text-3xl sm:text-4xl lg:text-[46px] font-semibold tracking-tight text-white leading-[1.06] [text-wrap:balance]">
                        <Link
                          href={href}
                          className="hover:text-blue-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
                        >
                          {project.title}
                        </Link>
                      </h2>

                      {project.metrics && (
                        <p className="text-lg sm:text-xl font-medium text-slate-300 leading-snug max-w-xl">
                          {project.metrics}
                        </p>
                      )}

                      <div className="pt-2">
                        <Link
                          href={href}
                          className="inline-flex items-center gap-2 text-sm sm:text-base font-medium text-white hover:text-blue-400 transition-colors border-b border-white/25 hover:border-blue-400 pb-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-t"
                        >
                          <span>Architecture breakdown</span>
                          <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

    </div>
  );
}
