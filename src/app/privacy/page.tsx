import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  PiBookOpenTextDuotone as BookOpen,
  PiShieldCheckDuotone as ShieldCheck,
} from "react-icons/pi";
import MarkdownArticle from "@/components/blog/MarkdownArticle";
import ConsentTriggerButton from "@/components/legal/ConsentTriggerButton";
import JsonLd from "@/components/seo/JsonLd";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { extractMarkdownHeadings } from "@/lib/articles-shared";
import { getPublicSiteContent } from "@/lib/server/public-content";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Notice & Data Consent (DPDP Act)",
  description:
    "Itemized privacy notice, specific data processing purposes, consent withdrawal controls, and Grievance Officer contact details for Factual Technologies.",
  path: "/privacy",
  keywords: [
    "Factual Technologies Privacy Notice",
    "DPDP Act Privacy Notice India",
    "Grievance Officer",
    "Consent Withdrawal",
  ],
});

function LegalPageFallback({ title }: { title: string }) {
  return (
    <div className="w-full overflow-x-clip bg-transparent text-slate-900" aria-busy="true">
      <section className="pt-24 pb-10 sm:pt-32 sm:pb-14 border-b border-slate-200/80">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-4">
          <div className="h-4 w-36 rounded bg-slate-100 animate-pulse" />
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-slate-950">
            {title}
          </h1>
          <div className="h-5 w-2/3 max-w-xl rounded bg-slate-100 animate-pulse" />
        </div>
      </section>
      <section className="py-12 sm:py-16 bg-[#F8FAFC]/70">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 animate-pulse">
          <div className="hidden lg:block lg:col-span-4 h-72 rounded-2xl bg-white border border-slate-200/80" />
          <div className="lg:col-span-8 space-y-6">
            <div className="h-44 rounded-2xl bg-white border border-slate-200/80" />
            <div className="h-72 rounded-2xl bg-white border border-slate-200/80" />
          </div>
        </div>
      </section>
    </div>
  );
}

async function PrivacyContent() {
  const { legal } = await getPublicSiteContent();
  const policyHeadings = extractMarkdownHeadings(legal.privacyPolicyMarkdown);

  const outlineItems = [
    { id: "grievance-officer", text: "Data Fiduciary & Grievance Officer" },
    ...(legal.dataPurposes.length > 0
      ? [{ id: "data-schedule", text: "Itemized Personal Data & Purpose Schedule" }]
      : []),
    ...policyHeadings
      .filter((h) => h.level === 2)
      .map((h) => ({ id: h.id, text: h.text })),
  ];

  return (
    <div className="w-full overflow-x-clip bg-transparent text-slate-900">
      {/* 1. FULL-WIDTH HEADER */}
      <section className="pt-24 pb-10 sm:pt-32 sm:pb-14 border-b border-slate-200/80 bg-transparent">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          <Breadcrumbs
            items={[{ name: "Home", href: "/" }, { name: "Privacy Notice" }]}
            className="mb-5"
          />

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs sm:text-sm font-mono font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-800 border border-slate-200/80">
                  Version {legal.policyVersion}
                </span>
                <span className="text-xs sm:text-sm font-mono text-slate-600">
                  Last updated: {legal.lastUpdated}
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-slate-950 leading-[1.08] [text-wrap:balance]">
                Privacy Notice &amp; Data Protection
              </h1>

              <p className="font-sans text-base lg:text-lg text-slate-600 leading-relaxed max-w-[65ch] [text-wrap:pretty]">
                Clear itemized notice of personal data collected by {legal.entityName}, specific processing purposes, consent withdrawal, and grievance redressal.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <ConsentTriggerButton
                label="Manage or Withdraw Consent"
                className="min-h-[44px] px-5 py-2.5 rounded-full bg-slate-950 text-white hover:bg-blue-700 text-sm font-semibold transition-colors cursor-pointer"
              />
              <Link
                href="/terms"
                className="min-h-[44px] px-5 py-2.5 rounded-full border border-slate-300 bg-white text-slate-900 hover:bg-slate-50 text-sm font-semibold inline-flex items-center transition-colors"
              >
                Read Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FULL-WIDTH SPLIT GRID: STICKY OUTLINE SIDEBAR + LEGAL PROSE */}
      <section className="py-10 sm:py-16 bg-[#F8FAFC]/70 overflow-x-clip">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          {/* Mobile Quick Outline Jump Bar */}
          {outlineItems.length > 0 && (
            <div className="lg:hidden mb-6 -mx-6 px-6 sm:-mx-10 sm:px-10 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <nav aria-label="Privacy sections" className="inline-flex flex-nowrap gap-2 pb-1">
                {outlineItems.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="min-h-[40px] inline-flex items-center px-3.5 py-1.5 rounded-full bg-white border border-slate-200/80 text-xs sm:text-sm font-medium text-slate-800 whitespace-nowrap shrink-0"
                  >
                    {item.text}
                  </a>
                ))}
              </nav>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-14 items-start">
            {/* Sticky Left Outline Sidebar on lg+ */}
            <aside className="hidden lg:block lg:col-span-4 xl:col-span-3 lg:sticky lg:top-24 space-y-5">
              <div className="rounded-2xl bg-[#050814] text-white p-6 space-y-3.5">
                <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono text-blue-300">
                  <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>DPDP Compliance Summary</span>
                </div>
                <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                  {legal.entityName} operates under {legal.jurisdiction} data protection rules with explicit opt-in consent and zero third-party ad trackers.
                </p>
                <div className="pt-3 border-t border-white/15 flex items-center justify-between text-xs font-mono text-slate-300">
                  <span>Policy v{legal.policyVersion}</span>
                  <span>Updated {legal.lastUpdated}</span>
                </div>
              </div>

              {outlineItems.length > 0 && (
                <div className="rounded-2xl border border-slate-200/90 bg-white p-6 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-mono tracking-[0.01em] text-slate-600 font-medium">
                    <BookOpen className="w-4 h-4 text-blue-600" aria-hidden="true" />
                    <span>Notice Outline</span>
                  </div>
                  <nav aria-label="Privacy Notice Outline" className="space-y-1">
                    {outlineItems.map((item) => (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        className="block rounded-lg px-2.5 py-2 text-sm sm:text-[15px] font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                      >
                        {item.text}
                      </a>
                    ))}
                  </nav>
                </div>
              )}
            </aside>

            {/* Right Main Legal Column */}
            <div className="lg:col-span-8 xl:col-span-9 min-w-0 space-y-8">
              {/* Grievance Officer Card */}
              <div
                id="grievance-officer"
                className="scroll-mt-28 rounded-2xl bg-white border border-slate-200/90 p-6 sm:p-8"
              >
                <h2 className="font-display text-2xl font-semibold text-slate-950">
                  Data Fiduciary &amp; Grievance Officer
                </h2>
                <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-[68ch] leading-relaxed">
                  Contact our designated officer for consent withdrawal, access, correction, erasure requests, or privacy grievances under the DPDP Act.
                </p>
                <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm sm:text-base border-t border-slate-100 pt-5">
                  <div>
                    <dt className="text-xs font-medium tracking-[0.01em] text-slate-600">
                      Officer &amp; Role
                    </dt>
                    <dd className="mt-1 font-medium text-slate-950">
                      {legal.grievanceOfficerName} — {legal.grievanceOfficerRole}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium tracking-[0.01em] text-slate-600">
                      Grievance Email
                    </dt>
                    <dd className="mt-1">
                      <a
                        href={`mailto:${legal.grievanceEmail}`}
                        className="font-medium text-blue-700 hover:text-blue-900 underline underline-offset-4 break-all"
                      >
                        {legal.grievanceEmail}
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium tracking-[0.01em] text-slate-600">
                      Office Address
                    </dt>
                    <dd className="mt-1 text-slate-700">{legal.grievanceAddress}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium tracking-[0.01em] text-slate-600">
                      Resolution SLA
                    </dt>
                    <dd className="mt-1 text-slate-700">{legal.grievanceSla}</dd>
                  </div>
                </dl>
              </div>

              {/* Itemized Data Schedule */}
              {legal.dataPurposes.length > 0 && (
                <div
                  id="data-schedule"
                  className="scroll-mt-28 rounded-2xl bg-white border border-slate-200/90 overflow-hidden"
                >
                  <div className="p-6 sm:p-8 border-b border-slate-100">
                    <h2 className="font-display text-2xl font-semibold text-slate-950">
                      Itemized Personal Data &amp; Purpose Schedule
                    </h2>
                    <p className="mt-1.5 text-sm sm:text-base text-slate-600 max-w-[68ch] leading-relaxed">
                      Each data category below is processed strictly for its mapped purpose.
                    </p>
                  </div>
                  <div className="divide-y divide-slate-200/80">
                    {legal.dataPurposes.map((item) => (
                      <div
                        key={item.id}
                        className="p-6 sm:px-8 grid grid-cols-1 md:grid-cols-12 gap-5 text-sm sm:text-base leading-relaxed"
                      >
                        <div className="md:col-span-4">
                          <div className="font-semibold text-slate-950">
                            {item.category}
                          </div>
                          <span className="mt-2 inline-block text-xs font-mono px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                            {item.legalBasis}
                          </span>
                        </div>
                        <div className="md:col-span-4 text-slate-700">
                          <span className="block text-xs font-medium tracking-[0.01em] text-slate-500 mb-1.5">
                            Data Collected
                          </span>
                          {item.dataCollected}
                        </div>
                        <div className="md:col-span-4 text-slate-700">
                          <span className="block text-xs font-medium tracking-[0.01em] text-slate-500 mb-1.5">
                            Specific Purpose &amp; Retention
                          </span>
                          <p>{item.purpose}</p>
                          <p className="mt-1 text-xs font-mono text-slate-500">
                            Retention: {item.retention}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Legal Prose Card */}
              <div className="rounded-2xl bg-white border border-slate-200/90 p-6 sm:p-10">
                <div className="max-w-[72ch]">
                  <MarkdownArticle markdown={legal.privacyPolicyMarkdown} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function PrivacyPage() {
  return (
    <>
      <JsonLd
        id="ld-privacy-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Privacy Notice", path: "/privacy" },
        ])}
      />
      <Suspense fallback={<LegalPageFallback title="Privacy Notice & Data Protection" />}>
        <PrivacyContent />
      </Suspense>
    </>
  );
}
