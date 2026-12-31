import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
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
    <div className="w-full overflow-x-clip bg-white text-slate-950" aria-busy="true">
      <section className="pt-28 pb-12 sm:pt-36 sm:pb-16 border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-4">
          <div className="h-4 w-36 rounded bg-slate-200/70 animate-pulse" />
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-slate-950">
            {title}
          </h1>
          <div className="h-5 w-2/3 max-w-xl rounded bg-slate-200/70 animate-pulse" />
        </div>
      </section>
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-6 animate-pulse">
          <div className="h-32 rounded-xl bg-slate-100" />
          <div className="h-64 rounded-xl bg-slate-100" />
        </div>
      </section>
    </div>
  );
}

async function PrivacyContent() {
  const { legal } = await getPublicSiteContent();
  const policyHeadings = extractMarkdownHeadings(legal.privacyPolicyMarkdown);

  const outlineItems = [
    { id: "grievance-officer", text: "Grievance Officer" },
    ...(legal.dataPurposes.length > 0
      ? [{ id: "data-schedule", text: "Data & Purpose Schedule" }]
      : []),
    ...policyHeadings
      .filter((h) => h.level === 2)
      .map((h) => ({ id: h.id, text: h.text })),
  ];

  return (
    <div className="w-full overflow-x-clip bg-white text-slate-950">
      {/* 1. Bold Light Header */}
      <section className="pt-28 pb-12 sm:pt-36 sm:pb-16">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-6">
          <Breadcrumbs
            items={[{ name: "Home", href: "/" }, { name: "Privacy Notice" }]}
          />

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-mono text-slate-500">
            <span>Version {legal.policyVersion}</span>
            <span aria-hidden="true">·</span>
            <span>Updated {legal.lastUpdated}</span>
            <span aria-hidden="true">·</span>
            <span>{legal.jurisdiction}</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-7xl font-semibold tracking-tight text-slate-950 leading-[1.03] max-w-4xl [text-wrap:balance]">
            Privacy Notice &amp; Data Protection
          </h1>

          <p className="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-3xl [text-wrap:pretty]">
            Clear itemized notice of personal data collected by {legal.entityName}, processing purposes, consent withdrawal, and grievance redressal.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <ConsentTriggerButton
              label="Manage or Withdraw Consent"
              className="min-h-[44px] px-5 py-2.5 rounded-full bg-slate-950 text-white hover:bg-blue-700 text-sm font-semibold transition-colors cursor-pointer"
            />
            <Link
              href="/terms"
              className="text-sm font-medium text-slate-700 hover:text-slate-950 border-b border-slate-300 hover:border-slate-950 pb-1 transition-colors"
            >
              Read Terms of Service
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Dark Section Jump Strip */}
      {outlineItems.length > 0 && (
        <div className="bg-slate-950 text-white border-y border-white/12">
          <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 py-3.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <nav aria-label="Privacy sections" className="inline-flex flex-nowrap items-center gap-x-6 text-xs sm:text-sm">
              <span className="font-mono text-slate-400 shrink-0">Sections</span>
              {outlineItems.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="text-slate-200 hover:text-white font-medium whitespace-nowrap shrink-0 transition-colors"
                >
                  {item.text}
                </a>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* 3. Open White Legal Content (Zero Cards) */}
      <section className="py-12 sm:py-20 bg-white text-slate-950">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-16">
          <div id="grievance-officer" className="scroll-mt-28 space-y-6">
            <div className="space-y-2 max-w-3xl">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950">
                Data Fiduciary &amp; Grievance Officer
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Contact our designated officer for consent withdrawal, access, correction, erasure requests, or privacy grievances under the DPDP Act.
              </p>
            </div>
            <dl className="divide-y divide-slate-200 border-y border-slate-200 grid grid-cols-1 md:grid-cols-2 md:divide-y-0 md:gap-x-12">
              <div className="py-5 border-b border-slate-200">
                <dt className="text-xs font-mono text-slate-500">Officer &amp; Role</dt>
                <dd className="mt-1 text-base font-medium text-slate-950">
                  {legal.grievanceOfficerName} — {legal.grievanceOfficerRole}
                </dd>
              </div>
              <div className="py-5 border-b border-slate-200">
                <dt className="text-xs font-mono text-slate-500">Grievance Email</dt>
                <dd className="mt-1 text-base">
                  <a
                    href={`mailto:${legal.grievanceEmail}`}
                    className="font-medium text-blue-700 hover:text-blue-900 underline underline-offset-4 break-all"
                  >
                    {legal.grievanceEmail}
                  </a>
                </dd>
              </div>
              <div className="py-5 border-b border-slate-200 md:border-b-0">
                <dt className="text-xs font-mono text-slate-500">Office Address</dt>
                <dd className="mt-1 text-base text-slate-700">{legal.grievanceAddress}</dd>
              </div>
              <div className="py-5">
                <dt className="text-xs font-mono text-slate-500">Resolution SLA</dt>
                <dd className="mt-1 text-base text-slate-700">{legal.grievanceSla}</dd>
              </div>
            </dl>
          </div>

          {legal.dataPurposes.length > 0 && (
            <div id="data-schedule" className="scroll-mt-28 space-y-6">
              <div className="space-y-2 max-w-3xl">
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950">
                  Itemized Personal Data &amp; Purpose Schedule
                </h2>
                <p className="text-base text-slate-600 leading-relaxed">
                  Each data category below is processed strictly for its mapped purpose.
                </p>
              </div>
              <div className="divide-y divide-slate-200 border-y border-slate-200">
                {legal.dataPurposes.map((item) => (
                  <div
                    key={item.id}
                    className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 text-sm sm:text-base leading-relaxed"
                  >
                    <div className="md:col-span-4 space-y-1">
                      <div className="font-semibold text-slate-950">{item.category}</div>
                      <p className="text-xs font-mono text-slate-500">{item.legalBasis}</p>
                    </div>
                    <div className="md:col-span-4 text-slate-700">
                      <span className="block text-xs font-mono text-slate-500 mb-1">Data Collected</span>
                      {item.dataCollected}
                    </div>
                    <div className="md:col-span-4 text-slate-700">
                      <span className="block text-xs font-mono text-slate-500 mb-1">Purpose &amp; Retention</span>
                      <p>{item.purpose}</p>
                      <p className="mt-1 text-xs font-mono text-slate-500">Retention: {item.retention}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-slate-200">
            <MarkdownArticle markdown={legal.privacyPolicyMarkdown} />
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
