'use client';

import React, { useState } from "react";
import { ChevronDown, ExternalLink, Eye, EyeOff, Plus, Trash2 } from "lucide-react";
import ImageUploadButton from "@/components/admin/ImageUploadButton";
import { PRODUCTS } from "@/lib/products";
import { SERVICE_PILLARS } from "@/lib/seo-pillars";
import type { EditableProduct, EditableServicePillar } from "@/lib/site-defaults";

type RequestDeleteFn = (
  title: string,
  description: string,
  onConfirm: () => void,
  confirmLabel?: string
) => void;

const INPUT_CLS =
  "w-full min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs sm:text-sm text-slate-900 bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600";
const TEXTAREA_CLS =
  "w-full p-2.5 rounded-lg border border-slate-200 text-xs sm:text-sm text-slate-800 bg-white leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600";

function toLines(items?: string[]): string {
  return (items || []).join("\n");
}

function fromLines(raw: string): string[] {
  return raw.split("\n").map((line) => line.trim()).filter(Boolean);
}

function cloneDefaultPillars(): EditableServicePillar[] {
  return SERVICE_PILLARS.map((p) => ({
    ...p,
    keywords: [...p.keywords],
    outcomes: [...p.outcomes],
    architectureHighlights: p.architectureHighlights.map((h) => ({ ...h })),
    deliverables: [...p.deliverables],
    complianceStandards: [...p.complianceStandards],
    relatedCaseStudySlugs: [...p.relatedCaseStudySlugs],
    relatedArticleSlugs: [...p.relatedArticleSlugs],
    faqs: p.faqs.map((f) => ({ ...f })),
    deliverySteps: (p.deliverySteps || []).map((s) => ({ ...s })),
    enabled: true,
  }));
}

function cloneDefaultProducts(): EditableProduct[] {
  return PRODUCTS.map((p) => ({
    ...p,
    workflows: p.workflows.map((w) => ({ ...w })),
    demoChecklist: [...p.demoChecklist],
    faqs: p.faqs.map((f) => ({ ...f })),
    demoEvidence: p.demoEvidence
      ? {
          ...p.demoEvidence,
          image: { ...p.demoEvidence.image },
          steps: p.demoEvidence.steps.map((s) => ({ ...s })),
        }
      : undefined,
    enabled: true,
  }));
}

function PairListEditor({
  heading,
  addLabel,
  firstLabel,
  secondLabel,
  items,
  onChange,
}: {
  heading: string;
  addLabel: string;
  firstLabel: string;
  secondLabel: string;
  items: Array<{ first: string; second: string }>;
  onChange: (next: Array<{ first: string; second: string }>) => void;
}) {
  return (
    <div className="space-y-2.5 pt-3 border-t border-slate-100">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-800">
          {heading} ({items.length})
        </span>
        <button
          type="button"
          onClick={() => onChange([...items, { first: "", second: "" }])}
          className="inline-flex items-center gap-1 min-h-[30px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{addLabel}</span>
        </button>
      </div>
      <div className="space-y-2">
        {items.map((row, idx) => (
          <div key={idx} className="p-3 rounded-lg bg-white border border-slate-200 space-y-2">
            <div className="flex items-center gap-2">
              <input
                type="text"
                aria-label={`${firstLabel} #${idx + 1}`}
                value={row.first}
                onChange={(e) =>
                  onChange(items.map((it, i) => (i === idx ? { ...it, first: e.target.value } : it)))
                }
                placeholder={firstLabel}
                className={`${INPUT_CLS} flex-1 font-medium`}
              />
              <button
                type="button"
                aria-label={`Remove ${heading} item #${idx + 1}`}
                onClick={() => onChange(items.filter((_, i) => i !== idx))}
                className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
            <textarea
              rows={2}
              aria-label={`${secondLabel} #${idx + 1}`}
              value={row.second}
              onChange={(e) =>
                onChange(items.map((it, i) => (i === idx ? { ...it, second: e.target.value } : it)))
              }
              placeholder={secondLabel}
              className={TEXTAREA_CLS}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ServicePillarsEditor({
  servicePillars,
  onChange,
  requestDelete,
  showToast,
}: {
  servicePillars?: EditableServicePillar[];
  onChange: (next: EditableServicePillar[]) => void;
  requestDelete: RequestDeleteFn;
  showToast: (msg: string) => void;
}) {
  const list = servicePillars ?? cloneDefaultPillars();
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  const patch = (idx: number, updates: Partial<EditableServicePillar>) => {
    onChange(list.map((item, i) => (i === idx ? { ...item, ...updates } : item)));
  };

  const handleAdd = () => {
    const slug = `new-service-${list.length + 1}`;
    onChange([
      ...list,
      {
        slug,
        title: "New Service",
        shortName: "New Service",
        seoTitle: "New Service | Factual Technologies",
        seoDescription: "Describe what this service delivers and who it is for.",
        keywords: [],
        heroSummary: "Plain-English summary shown on the service detail page.",
        outcomes: ["Clear scoped outcome"],
        architectureHighlights: [{ title: "Core capability", detail: "What gets built and handed over." }],
        deliverables: ["Source code and handover documentation"],
        complianceStandards: [],
        relatedCaseStudySlugs: [],
        relatedArticleSlugs: [],
        deliverySteps: [{ title: "Scope the work", detail: "Agree deliverables and milestones." }],
        faqs: [],
        enabled: true,
      },
    ]);
    setOpenIdx(list.length);
    showToast("Service page added.");
  };

  return (
    <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-base sm:text-lg font-semibold text-slate-950">
            Service Pages ({list.length})
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Add, edit, hide, or delete services shown on /services and /services/[slug].
          </p>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-xs font-semibold cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Add Service</span>
        </button>
      </div>

      <div className="space-y-3">
        {list.map((pillar, idx) => {
          const isOpen = openIdx === idx;
          const isEnabled = pillar.enabled !== false;
          return (
            <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                >
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-950 truncate">{pillar.shortName || pillar.title}</div>
                    <div className="text-xs font-mono text-slate-500 truncate">/services/{pillar.slug}</div>
                  </div>
                </button>
                <div className="flex items-center gap-1.5 shrink-0">
                  <a
                    href={`/services/${pillar.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-blue-600"
                    title="Open live page"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    aria-pressed={isEnabled}
                    onClick={() => patch(idx, { enabled: !isEnabled })}
                    className={`inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                      isEnabled
                        ? "bg-slate-950 text-white border-slate-950"
                        : "bg-white text-slate-600 border-slate-200"
                    }`}
                  >
                    {isEnabled ? <Eye className="w-3.5 h-3.5" aria-hidden="true" /> : <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />}
                    <span>{isEnabled ? "Shown" : "Hidden"}</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${pillar.title}`}
                    onClick={() =>
                      requestDelete(
                        "Delete Service Page",
                        `Remove "${pillar.title}" from /services?`,
                        () => {
                          onChange(list.filter((_, i) => i !== idx));
                          setOpenIdx(null);
                          showToast("Service page removed.");
                        }
                      )
                    }
                    className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="p-4 pt-3 border-t border-slate-200 bg-white space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700">Title</label>
                      <input type="text" value={pillar.title} onChange={(e) => patch(idx, { title: e.target.value })} className={INPUT_CLS} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700">Short Name</label>
                      <input type="text" value={pillar.shortName} onChange={(e) => patch(idx, { shortName: e.target.value })} className={INPUT_CLS} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700">URL Slug</label>
                      <input type="text" value={pillar.slug} onChange={(e) => patch(idx, { slug: e.target.value })} className={`${INPUT_CLS} font-mono`} />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700">SEO Title</label>
                      <input type="text" value={pillar.seoTitle} onChange={(e) => patch(idx, { seoTitle: e.target.value })} className={INPUT_CLS} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700">SEO Description</label>
                      <input type="text" value={pillar.seoDescription} onChange={(e) => patch(idx, { seoDescription: e.target.value })} className={INPUT_CLS} />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Hero Summary</label>
                    <textarea rows={2} value={pillar.heroSummary} onChange={(e) => patch(idx, { heroSummary: e.target.value })} className={TEXTAREA_CLS} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700">Outcomes (one per line)</label>
                      <textarea rows={3} value={toLines(pillar.outcomes)} onChange={(e) => patch(idx, { outcomes: fromLines(e.target.value) })} className={TEXTAREA_CLS} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700">Deliverables (one per line)</label>
                      <textarea rows={3} value={toLines(pillar.deliverables)} onChange={(e) => patch(idx, { deliverables: fromLines(e.target.value) })} className={TEXTAREA_CLS} />
                    </div>
                  </div>
                  <PairListEditor
                    heading="Highlights"
                    addLabel="Add Highlight"
                    firstLabel="Highlight Title"
                    secondLabel="Highlight Detail"
                    items={pillar.architectureHighlights.map((h) => ({ first: h.title, second: h.detail }))}
                    onChange={(next) => patch(idx, { architectureHighlights: next.map((r) => ({ title: r.first, detail: r.second })) })}
                  />
                  <PairListEditor
                    heading="Delivery Steps"
                    addLabel="Add Step"
                    firstLabel="Step Title"
                    secondLabel="Step Detail"
                    items={(pillar.deliverySteps || []).map((s) => ({ first: s.title, second: s.detail }))}
                    onChange={(next) => patch(idx, { deliverySteps: next.map((r) => ({ title: r.first, detail: r.second })) })}
                  />
                  <PairListEditor
                    heading="FAQs"
                    addLabel="Add FAQ"
                    firstLabel="Question"
                    secondLabel="Answer"
                    items={pillar.faqs.map((f) => ({ first: f.q, second: f.a }))}
                    onChange={(next) => patch(idx, { faqs: next.map((r) => ({ q: r.first, a: r.second })) })}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ProductsEditor({
  products,
  onChange,
  requestDelete,
  showToast,
}: {
  products?: EditableProduct[];
  onChange: (next: EditableProduct[]) => void;
  requestDelete: RequestDeleteFn;
  showToast: (msg: string) => void;
}) {
  const list = products ?? cloneDefaultProducts();
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const patch = (idx: number, updates: Partial<EditableProduct>) => {
    onChange(list.map((item, i) => (i === idx ? { ...item, ...updates } : item)));
  };

  const handleAdd = () => {
    const slug = `new-product-${list.length + 1}`;
    onChange([
      ...list,
      {
        slug,
        name: "New Product",
        category: "Business software",
        title: "New Product | Factual Technologies",
        description: "Plain-English summary of what this software product helps teams do.",
        audience: "Who uses this product.",
        image: "/projects/sancharone-dashboard.png",
        imageAlt: "Product preview screenshot",
        imageCaption: "",
        workflows: [{ title: "Core workflow", description: "Describe the main workflow." }],
        demoChecklist: ["Walk through the core workflow with sample records."],
        faqs: [],
        enabled: true,
      },
    ]);
    setOpenIdx(list.length);
    showToast("Product added.");
  };

  return (
    <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-base sm:text-lg font-semibold text-slate-950">
            Software Products ({list.length})
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Add, edit, hide, or delete products shown on /products, /products/[slug], homepage carousel, and footer.
          </p>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-xs font-semibold cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Add Product</span>
        </button>
      </div>

      <div className="space-y-3">
        {list.map((product, idx) => {
          const isOpen = openIdx === idx;
          const isEnabled = product.enabled !== false;
          return (
            <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                >
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-950 truncate">{product.name}</div>
                    <div className="text-xs text-slate-500 truncate">
                      {product.category} · <span className="font-mono">/products/{product.slug}</span>
                    </div>
                  </div>
                </button>
                <div className="flex items-center gap-1.5 shrink-0">
                  <a
                    href={`/products/${product.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-blue-600"
                    title="Open live page"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    aria-pressed={isEnabled}
                    onClick={() => patch(idx, { enabled: !isEnabled })}
                    className={`inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                      isEnabled
                        ? "bg-slate-950 text-white border-slate-950"
                        : "bg-white text-slate-600 border-slate-200"
                    }`}
                  >
                    {isEnabled ? <Eye className="w-3.5 h-3.5" aria-hidden="true" /> : <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />}
                    <span>{isEnabled ? "Shown" : "Hidden"}</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${product.name}`}
                    onClick={() =>
                      requestDelete(
                        "Delete Product",
                        `Remove "${product.name}" from /products?`,
                        () => {
                          onChange(list.filter((_, i) => i !== idx));
                          setOpenIdx(null);
                          showToast("Product removed.");
                        }
                      )
                    }
                    className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="p-4 pt-3 border-t border-slate-200 bg-white space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700">Name</label>
                      <input type="text" value={product.name} onChange={(e) => patch(idx, { name: e.target.value })} className={INPUT_CLS} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700">Category</label>
                      <input type="text" value={product.category} onChange={(e) => patch(idx, { category: e.target.value })} className={INPUT_CLS} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700">URL Slug</label>
                      <input type="text" value={product.slug} onChange={(e) => patch(idx, { slug: e.target.value })} className={`${INPUT_CLS} font-mono`} />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700">SEO Title</label>
                      <input type="text" value={product.title} onChange={(e) => patch(idx, { title: e.target.value })} className={INPUT_CLS} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700">Product Website URL</label>
                      <input type="text" value={product.website || ""} onChange={(e) => patch(idx, { website: e.target.value || undefined })} placeholder="https://example.com" className={`${INPUT_CLS} font-mono`} />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Description</label>
                    <textarea rows={2} value={product.description} onChange={(e) => patch(idx, { description: e.target.value })} className={TEXTAREA_CLS} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Audience</label>
                    <input type="text" value={product.audience} onChange={(e) => patch(idx, { audience: e.target.value })} className={INPUT_CLS} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700">Product Image URL</label>
                      <div className="flex items-start gap-2">
                        <input type="text" value={product.image} onChange={(e) => patch(idx, { image: e.target.value })} className={`${INPUT_CLS} flex-1 font-mono`} />
                        <ImageUploadButton label="Upload" onUploaded={(url) => patch(idx, { image: url })} />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700">Image Alt Text</label>
                      <input type="text" value={product.imageAlt} onChange={(e) => patch(idx, { imageAlt: e.target.value })} className={INPUT_CLS} />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Image Caption</label>
                    <input type="text" value={product.imageCaption} onChange={(e) => patch(idx, { imageCaption: e.target.value })} className={INPUT_CLS} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Demo Checklist (one per line)</label>
                    <textarea rows={3} value={toLines(product.demoChecklist)} onChange={(e) => patch(idx, { demoChecklist: fromLines(e.target.value) })} className={TEXTAREA_CLS} />
                  </div>
                  <PairListEditor
                    heading="Workflows"
                    addLabel="Add Workflow"
                    firstLabel="Workflow Title"
                    secondLabel="Workflow Description"
                    items={product.workflows.map((w) => ({ first: w.title, second: w.description }))}
                    onChange={(next) => patch(idx, { workflows: next.map((r) => ({ title: r.first, description: r.second })) })}
                  />
                  <PairListEditor
                    heading="FAQs"
                    addLabel="Add FAQ"
                    firstLabel="Question"
                    secondLabel="Answer"
                    items={product.faqs.map((f) => ({ first: f.q, second: f.a }))}
                    onChange={(next) => patch(idx, { faqs: next.map((r) => ({ q: r.first, a: r.second })) })}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
