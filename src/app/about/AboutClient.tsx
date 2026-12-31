'use client';

import React from 'react';
import Image from 'next/image';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import { siteConfig as defaultSiteConfig } from '@/lib/data';
import { useSiteContent } from '@/lib/site-store';

export default function AboutPage() {
  const { content } = useSiteContent();

  const about = content.aboutPage || {
    heroBadge: '',
    heroTitle: 'Senior software engineering without agency handoffs',
    heroSubtitle: defaultSiteConfig.description,
    foundingConvictionTitle: 'Senior engineers from kickoff through production handover',
    foundingConvictionText:
      'We started Factual Technologies so teams hiring outside engineering help get experienced builders who write production code directly inside their codebase.',
    values: [],
  };

  const heroTitle =
    about.heroTitle?.trim() || 'Senior software engineering without agency handoffs';
  const heroSubtitle = about.heroSubtitle?.trim() || defaultSiteConfig.description;
  const foundingTitle =
    about.foundingConvictionTitle?.trim() ||
    'Senior engineers from kickoff through production handover';

  const narrativeParagraphs =
    about.narrativeParagraphs ?? [
      about.foundingConvictionText ||
        'Many software consultancies pitch senior leads during discovery and hand delivery off to junior staff once a contract starts. We keep our pods small and staff every engagement with experienced engineers.',
      'Our team works directly inside your issue tracker, pull requests, and staging environments—pairing with your leads rather than operating behind account managers.',
      'When a project wraps, your team inherits readable architecture, test coverage, and runbooks they can maintain independently.',
    ];

  const valuesList = about.values && about.values.length > 0 ? about.values : [];
  const vm = about.visionMission;
  const hasVm = Boolean(
    vm && (vm.visionTitle || vm.visionText || vm.missionTitle || vm.missionText)
  );
  const teamMembers = about.teamMembers ?? [];
  const officeAddress =
    content.contactPage?.officeAddress || content.meta?.address || 'Kutch, Gujarat, India';

  return (
    <div className="w-full bg-white text-slate-900 overflow-x-clip">
      {/* 1. Statement & Single Editorial Photo */}
      <section className="pt-24 pb-12 sm:pt-32 sm:pb-16">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-6">
          <Breadcrumbs
            items={[
              { name: 'Home', href: '/' },
              { name: 'About' },
            ]}
          />

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-slate-950 leading-[1.06] max-w-4xl [text-wrap:balance]">
            {heroTitle}
          </h1>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 max-w-5xl">
            <p className="text-base sm:text-xl text-slate-600 leading-relaxed max-w-3xl [text-wrap:pretty]">
              {heroSubtitle}
            </p>
            <span className="text-sm font-mono text-slate-500 shrink-0">{officeAddress}</span>
          </div>

          <div className="pt-4">
            <div className="relative w-full aspect-[16/9] sm:aspect-[21/9] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80">
              <Image
                src="/images/engineering-pair.jpg"
                alt="Senior engineers collaborating at Factual Technologies"
                fill
                priority
                sizes="(max-width: 1360px) 100vw, 1360px"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Who We Are & How We Work (Dark Contrast Band, Zero Cards) */}
      <section id="who-we-are" className="py-12 sm:py-20 bg-slate-950 text-white scroll-mt-20">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
            <h2 className="lg:col-span-5 font-display text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-white leading-[1.15] [text-wrap:balance]">
              {foundingTitle}
            </h2>

            <div className="lg:col-span-7 space-y-5">
              {narrativeParagraphs.map((para, idx) => (
                <p
                  key={idx}
                  className={
                    idx === 0
                      ? 'text-lg sm:text-xl text-white leading-[1.6] [text-wrap:pretty]'
                      : 'text-base sm:text-[17px] text-slate-300 leading-[1.75] [text-wrap:pretty]'
                  }
                >
                  {para}
                </p>
              ))}
            </div>
          </div>

          {/* Numbered Hairline Principles */}
          {valuesList.length > 0 && (
            <div className="pt-12 border-t border-white/12">
              <h2 className="text-xs font-mono text-slate-400 mb-6">How we work</h2>
              <div className="divide-y divide-white/12 border-y border-white/12">
                {valuesList.map((val, idx) => (
                  <div
                    key={val.id || val.title}
                    className="py-6 sm:py-7 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 items-baseline"
                  >
                    <span className="md:col-span-1 font-mono text-xs text-blue-400 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <h3 className="md:col-span-4 font-display text-xl font-semibold text-white tracking-tight">
                      {val.title}
                    </h3>
                    <p className="md:col-span-7 text-base text-slate-300 leading-relaxed [text-wrap:pretty]">
                      {val.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Open Two-Column Operating Rules */}
          {hasVm && vm && (
            <div className="pt-12 border-t border-white/12 grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20">
              {(vm.visionTitle || vm.visionText) && (
                <div className="space-y-4">
                  <h3 className="font-display text-2xl font-semibold tracking-tight text-white">
                    {vm.visionTitle || 'How we build AI systems'}
                  </h3>
                  {vm.visionText && (
                    <p className="text-base text-slate-300 leading-relaxed">{vm.visionText}</p>
                  )}
                  {(vm.visionBullets || []).length > 0 && (
                    <ul className="space-y-2 pt-2 text-sm sm:text-base text-slate-200 list-disc pl-5 marker:text-slate-500">
                      {(vm.visionBullets || []).map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {(vm.missionTitle || vm.missionText) && (
                <div className="space-y-4">
                  <h3 className="font-display text-2xl font-semibold tracking-tight text-white">
                    {vm.missionTitle || 'How we run projects'}
                  </h3>
                  {vm.missionText && (
                    <p className="text-base text-slate-300 leading-relaxed">{vm.missionText}</p>
                  )}
                  {(vm.missionBullets || []).length > 0 && (
                    <ul className="space-y-2 pt-2 text-sm sm:text-base text-slate-200 list-disc pl-5 marker:text-slate-500">
                      {(vm.missionBullets || []).map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 3. People (White Contrast Band, Zero Cards or Pills) */}
      {teamMembers.length > 0 && (
        <section className="py-12 sm:py-20 bg-white text-slate-950">
          <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-6">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950">
              Engineering Leadership
            </h2>
            <div className="divide-y divide-slate-200 border-y border-slate-200">
              {teamMembers.map((member) => (
                <div
                  key={member.id}
                  className="py-7 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start"
                >
                  <div className="lg:col-span-4 space-y-1">
                    <h3 className="font-display text-xl font-semibold text-slate-950 tracking-tight">
                      {member.name}
                    </h3>
                    <p className="text-sm font-medium text-blue-700">{member.role}</p>
                  </div>
                  <div className="lg:col-span-8 space-y-2">
                    <p className="text-base text-slate-600 leading-relaxed">{member.bio}</p>
                    {member.specialties.length > 0 && (
                      <p className="text-xs font-mono text-slate-500">
                        {member.specialties.join(' · ')}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

    </div>
  );
}
