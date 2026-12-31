"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { useInitialSiteContent } from "@/components/providers/SiteContentProvider";
import {
  DEFAULT_HERO_BG,
  DEFAULT_APPROACH,
  DEFAULT_NAVBAR,
  DEFAULT_CLIENTS_SECTION,
  DEFAULT_FOOTER,
  DEFAULT_BACK_TO_TOP,
  DEFAULT_DEPTH_CAROUSEL,
  DEFAULT_DRIFT_WALL,
  DEFAULT_ENGAGEMENT_BENEFITS,
  DEFAULT_FAQ_INTRO,
  DEFAULT_LATEST_INSIGHTS,
  DEFAULT_MANIFESTO,
  DEFAULT_SCROLL_STACK,
  DEFAULT_SITE_CONTENT,
  DEFAULT_DESIGN_GALLERY,
  DEFAULT_DESIGN_GALLERY_ITEMS,
  DEFAULT_TESTIMONIALS_SECTION,
  DEFAULT_WORKFLOW_STAGE,
  DEFAULT_WORK_SECTION,
  MASONRY_PRESETS,
  SCROLL_STACK_PRESETS,
  mergeSiteContent,
  type AboutPageContent,
  type AboutValueContent,
  type ApproachCardItem,
  type ApproachCardTheme,
  type ApproachSectionConfig,
  type ApproachVisualKind,
  type NavbarConfig,
  type NavbarDockPosition,
  type ClientsMarqueeConfig,
  type FooterConfig,
  type BackToTopConfig,
  type ContactPageContent,
  type ContactTimelineContent,
  type CTABannerContent,
  type DataPurposeItem,
  type DesignGalleryConfig,
  type DesignGalleryItem,
  type DriftWallConfig,
  type DriftWallDirection,
  type EditableProduct,
  type EditableServicePillar,
  type EngagementBenefitItem,
  type EngagementBenefitsConfig,
  type FAQContent,
  type FaqIntroConfig,
  type DepthCarouselConfig,
  type DepthCarouselEase,
  type DepthCarouselTiltDirection,
  type FullSiteContent,
  type HeroContent,
  type InboundMessage,
  type LatestInsightsConfig,
  type LegalComplianceContent,
  type ManifestoBadgeItem,
  type ManifestoBadgeTone,
  type ManifestoMetricItem,
  type ManifestoSectionConfig,
  type MasonryAnimateFrom,
  type MasonryCaptionsMode,
  type MasonryColumnsMode,
  type MasonryHoverEffect,
  type MasonryPreset,
  type MasonryPresetValues,
  type NavLinkContent,
  type ProcessStepContent,
  type ProjectContent,
  type ScrollStackConfig,
  type ScrollStackPreset,
  type ScrollStackPresetValues,
  type ServiceContent,
  type ServiceMetricContent,
  type ServicesPageContent,
  type ShapeGridShape,
  type SiteMetaContent,
  type SiteSnapshot,
  type TechStackContent,
  type TestimonialContent,
  type TestimonialsSectionConfig,
  type HeroHeightPreset,
  type HeroMediaFit,
  type HeroMediaPosition,
  type HeroMediaType,
  type HeroTextAlign,
  type HeroTextTone,
  type HeroTextVertical,
  type VisionMissionContent,
  type WorkPageContent,
  type WorkSectionConfig,
  type WorkflowMiniCard,
  type WorkflowStageConfig,
  type WorkflowTabItem,
} from "@/lib/site-defaults";

export {
  DEFAULT_HERO_BG,
  DEFAULT_APPROACH,
  DEFAULT_NAVBAR,
  DEFAULT_CLIENTS_SECTION,
  DEFAULT_FOOTER,
  DEFAULT_BACK_TO_TOP,
  DEFAULT_DEPTH_CAROUSEL,
  DEFAULT_DRIFT_WALL,
  DEFAULT_ENGAGEMENT_BENEFITS,
  DEFAULT_FAQ_INTRO,
  DEFAULT_LATEST_INSIGHTS,
  DEFAULT_MANIFESTO,
  DEFAULT_SCROLL_STACK,
  DEFAULT_SITE_CONTENT,
  DEFAULT_DESIGN_GALLERY,
  DEFAULT_DESIGN_GALLERY_ITEMS,
  DEFAULT_TESTIMONIALS_SECTION,
  DEFAULT_WORKFLOW_STAGE,
  DEFAULT_WORK_SECTION,
  MASONRY_PRESETS,
  SCROLL_STACK_PRESETS,
  mergeSiteContent,
  type AboutPageContent,
  type AboutValueContent,
  type ApproachCardItem,
  type ApproachCardTheme,
  type ApproachSectionConfig,
  type ApproachVisualKind,
  type NavbarConfig,
  type NavbarDockPosition,
  type ClientsMarqueeConfig,
  type FooterConfig,
  type BackToTopConfig,
  type ContactPageContent,
  type ContactTimelineContent,
  type CTABannerContent,
  type DataPurposeItem,
  type DesignGalleryConfig,
  type DesignGalleryItem,
  type DriftWallConfig,
  type DriftWallDirection,
  type EditableProduct,
  type EditableServicePillar,
  type EngagementBenefitItem,
  type EngagementBenefitsConfig,
  type FAQContent,
  type FaqIntroConfig,
  type DepthCarouselConfig,
  type DepthCarouselEase,
  type DepthCarouselTiltDirection,
  type FullSiteContent,
  type HeroContent,
  type InboundMessage,
  type LatestInsightsConfig,
  type LegalComplianceContent,
  type ManifestoBadgeItem,
  type ManifestoBadgeTone,
  type ManifestoMetricItem,
  type ManifestoSectionConfig,
  type MasonryAnimateFrom,
  type MasonryCaptionsMode,
  type MasonryColumnsMode,
  type MasonryHoverEffect,
  type MasonryPreset,
  type MasonryPresetValues,
  type NavLinkContent,
  type ProcessStepContent,
  type ProjectContent,
  type ScrollStackConfig,
  type ScrollStackPreset,
  type ScrollStackPresetValues,
  type ServiceContent,
  type ServiceMetricContent,
  type ServicesPageContent,
  type ShapeGridShape,
  type SiteMetaContent,
  type SiteSnapshot,
  type TechStackContent,
  type TestimonialContent,
  type TestimonialsSectionConfig,
  type HeroHeightPreset,
  type HeroMediaFit,
  type HeroMediaPosition,
  type HeroMediaType,
  type HeroTextAlign,
  type HeroTextTone,
  type HeroTextVertical,
  type VisionMissionContent,
  type WorkPageContent,
  type WorkSectionConfig,
  type WorkflowMiniCard,
  type WorkflowStageConfig,
  type WorkflowTabItem,
};

const EVENT_NAME = "factual:site_content_updated";
const PUBLIC_AUTH_ROUTES = [
  "/admin/login",
  "/admin/setup",
  "/admin/verify-email",
  "/admin/forgot-password",
  "/admin/reset-password",
];

type SiteStoreStatus = "hydrating" | "ready" | "error";

interface SiteStoreSnapshot {
  status: SiteStoreStatus;
  content: FullSiteContent;
  snapshots: SiteSnapshot[];
  saveStatus?: "idle" | "saving" | "saved" | "error";
  saveError?: string | null;
}

const SERVER_STORE_SNAPSHOT: SiteStoreSnapshot = {
  status: "hydrating",
  content: DEFAULT_SITE_CONTENT,
  snapshots: [],
  saveStatus: "idle",
  saveError: null,
};

let storeSnapshot: SiteStoreSnapshot = SERVER_STORE_SNAPSHOT;
const storeSubscribers = new Set<() => void>();
let externalListenersAttached = false;
let bootstrapPromise: Promise<void> | null = null;
let bootstrapGeneration = 0;
let loadedScope: "none" | "public" | "admin" = "none";
let readyScope: "none" | "public" | "admin" = "none";
let localRevision = 0;
let saveTimer: ReturnType<typeof setTimeout> | null = null;
let pendingReason: string | undefined;
let activeSavePromise: Promise<void> | null = null;
let queuedSave: { content: FullSiteContent; reason?: string } | null = null;

function sanitizePublicContent(content: FullSiteContent): FullSiteContent {
  return content.messages.length === 0 ? content : { ...content, messages: [] };
}

function dispatchSiteContentUpdated(content: FullSiteContent): void {
  if (typeof window !== "undefined" && typeof window.dispatchEvent === "function") {
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: content }));
  }
}

function emitStoreChange(): void {
  storeSubscribers.forEach((listener) => {
    try {
      listener();
    } catch (err) {
      console.error("Site store listener error:", err);
    }
  });
}

function getDesiredScope(): "public" | "admin" {
  if (typeof window === "undefined") return "public";
  const path = window.location.pathname;
  const isAdmin =
    path.startsWith("/admin") &&
    !PUBLIC_AUTH_ROUTES.some((route) => path === route || path.startsWith(`${route}/`));
  return isAdmin ? "admin" : "public";
}

function subscribeSiteStore(listener: () => void): () => void {
  storeSubscribers.add(listener);
  if (
    typeof window !== "undefined" &&
    !externalListenersAttached &&
    typeof window.addEventListener === "function"
  ) {
    externalListenersAttached = true;
    window.addEventListener(EVENT_NAME, () => {
      emitStoreChange();
    });
  }
  return () => {
    storeSubscribers.delete(listener);
  };
}

function getClientStoreSnapshot(): SiteStoreSnapshot {
  return storeSnapshot;
}

/** Clears in-flight or active admin session state before applying public content. */
function resetAdminScopeToPublic(nextContent: FullSiteContent | null): void {
  bootstrapGeneration += 1;
  bootstrapPromise = null;
  loadedScope = "none";
  readyScope = "none";
  storeSnapshot = nextContent
    ? { status: "ready", content: sanitizePublicContent(nextContent), snapshots: [] }
    : SERVER_STORE_SNAPSHOT;
  emitStoreChange();
}

/** Seeds public client state from streamed SSR content without unlocking /admin or leaking admin state. */
export function seedPublicSiteContent(content: FullSiteContent): void {
  if (typeof window === "undefined") return;
  if (getDesiredScope() !== "public") return;
  if (readyScope === "public" && storeSnapshot.status === "ready") return;

  if (readyScope === "admin" || loadedScope === "admin") {
    resetAdminScopeToPublic(content);
    return;
  }

  storeSnapshot = {
    status: "ready",
    content: sanitizePublicContent(content),
    snapshots: [],
  };
  emitStoreChange();
}

/**
 * Client-side bridge rendered inside RootLayout's Suspense boundary to hydrate public
 * CMS state after SSR without blocking the initial static shell or /admin routes.
 */
export function SiteContentHydrator({ content }: { content: FullSiteContent }) {
  useEffect(() => {
    seedPublicSiteContent(content);
  }, [content]);

  return null;
}

/** Reloads site content from PostgreSQL via /api/site-content or /api/admin/site-content. */
export async function bootstrapSiteStore(force = false): Promise<void> {
  if (typeof window === "undefined") return;
  const desiredScope = getDesiredScope();

  if (!force && bootstrapPromise && loadedScope === desiredScope) {
    return bootstrapPromise;
  }

  if (!force && storeSnapshot.status === "ready" && readyScope === desiredScope) {
    return;
  }

  if (desiredScope === "public" && (readyScope === "admin" || loadedScope === "admin")) {
    readyScope = "none";
    storeSnapshot = SERVER_STORE_SNAPSHOT;
    emitStoreChange();
  }

  const gen = ++bootstrapGeneration;
  loadedScope = desiredScope;
  const startRevision = localRevision;
  const activePromise = (async () => {
    try {
      const endpoint =
        desiredScope === "admin" ? "/api/admin/site-content" : "/api/site-content";
      const res = await fetch(endpoint, {
        cache: "no-store",
        credentials: "same-origin",
      });

      if (gen !== bootstrapGeneration || getDesiredScope() !== desiredScope) {
        return;
      }

      if (!res.ok) {
        if (desiredScope === "admin" && res.status === 401) {
          readyScope = "none";
          loadedScope = "none";
          // Public auth guard handles redirect; keep safe baseline without error toast
          storeSnapshot = {
            status: "ready",
            content: sanitizePublicContent(storeSnapshot.content),
            snapshots: [],
          };
          emitStoreChange();
          return;
        }
        throw new Error(`HTTP ${res.status}`);
      }

      const data = (await res.json()) as {
        content?: Partial<FullSiteContent>;
        snapshots?: SiteSnapshot[];
      };

      if (gen !== bootstrapGeneration || getDesiredScope() !== desiredScope) {
        return;
      }

      const merged = mergeSiteContent(data.content);
      const nextContent =
        desiredScope === "admin"
          ? localRevision === startRevision
            ? merged
            : storeSnapshot.content
          : sanitizePublicContent(merged);

      storeSnapshot = {
        status: "ready",
        content: nextContent,
        snapshots:
          desiredScope === "admin"
            ? Array.isArray(data.snapshots)
              ? data.snapshots
              : storeSnapshot.snapshots
            : [],
      };
      readyScope = desiredScope;
      emitStoreChange();
      dispatchSiteContentUpdated(nextContent);
    } catch (err) {
      if (gen !== bootstrapGeneration) {
        return;
      }
      console.error("Failed to fetch site content from PostgreSQL:", err);
      if (desiredScope === "admin") {
        readyScope = "none";
        loadedScope = "none";
      }
      storeSnapshot = {
        status:
          storeSnapshot.status === "ready" && readyScope === desiredScope ? "ready" : "error",
        content:
          desiredScope === "admin"
            ? sanitizePublicContent(storeSnapshot.content)
            : storeSnapshot.content,
        snapshots: desiredScope === "admin" ? [] : storeSnapshot.snapshots,
      };
      emitStoreChange();
    } finally {
      if (gen === bootstrapGeneration) {
        bootstrapPromise = null;
      }
    }
  })();

  bootstrapPromise = activePromise;
  return activePromise;
}

/** Marks cached site content stale so next mounted view fetches fresh Postgres state cleanly. */
export function invalidateSiteStore(): void {
  bootstrapGeneration += 1;
  bootstrapPromise = null;
  loadedScope = "none";
  readyScope = "none";
  storeSnapshot = SERVER_STORE_SNAPSHOT;
  emitStoreChange();
}

function reportStoreFailure(actionLabel: string, status?: number, detail?: string): void {
  const message =
    status === 401
      ? `Session expired. Sign in again — ${actionLabel} was NOT saved.`
      : `${actionLabel} failed (${detail || (status ? `HTTP ${status}` : "network error")}). Please try again.`;
  storeSnapshot = { ...storeSnapshot, saveStatus: "error", saveError: message };
  emitStoreChange();
}

async function readErrorDetail(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { error?: string };
    if (body?.error) return body.error;
  } catch {
    // Ignore non-JSON error body
  }
  return `HTTP ${res.status}`;
}

async function postSnapshotToServer(label: string): Promise<boolean> {
  try {
    const res = await fetch("/api/admin/snapshots", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ name: label }),
    });
    if (!res.ok) {
      reportStoreFailure("Snapshot backup", res.status, await readErrorDetail(res));
      return false;
    }
    const data = (await res.json()) as { snapshots?: SiteSnapshot[] };
    if (Array.isArray(data.snapshots)) {
      storeSnapshot = { ...storeSnapshot, snapshots: data.snapshots };
      emitStoreChange();
    }
    return true;
  } catch (err) {
    console.error("Failed to create snapshot:", err);
    reportStoreFailure("Snapshot backup");
    return false;
  }
}

async function sendSingleSave(content: FullSiteContent, reason?: string): Promise<void> {
  storeSnapshot = { ...storeSnapshot, saveStatus: "saving", saveError: null };
  emitStoreChange();
  try {
    const res = await fetch("/api/admin/site-content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ content, reason }),
    });
    if (!res.ok) {
      reportStoreFailure("Your latest change", res.status, await readErrorDetail(res));
      return;
    }
    storeSnapshot = { ...storeSnapshot, saveStatus: "saved", saveError: null };
    emitStoreChange();
  } catch (err) {
    console.error("Failed to persist site content to PostgreSQL:", err);
    reportStoreFailure("Your latest change");
  }
}

function persistSiteContentToServer(content: FullSiteContent, reason?: string): void {
  // Serialize PUT requests so an earlier slower save never overwrites a newer edit.
  queuedSave = { content, reason };
  if (activeSavePromise) return;
  const drain = async () => {
    while (queuedSave) {
      const next = queuedSave;
      queuedSave = null;
      await sendSingleSave(next.content, next.reason);
    }
    activeSavePromise = null;
  };
  activeSavePromise = drain();
}

function saveContent(
  content: FullSiteContent,
  options?: { immediate?: boolean; reason?: string }
): void {
  localRevision += 1;
  storeSnapshot = {
    ...storeSnapshot,
    status: "ready",
    content,
  };
  emitStoreChange();

  if (typeof window === "undefined") return;
  dispatchSiteContentUpdated(content);

  pendingReason = options?.reason || pendingReason;
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }

  if (options?.immediate) {
    const reasonToSend = pendingReason;
    pendingReason = undefined;
    void persistSiteContentToServer(content, reasonToSend);
    return;
  }

  const contentToSave = content;
  saveTimer = setTimeout(() => {
    const reasonToSend = pendingReason;
    pendingReason = undefined;
    saveTimer = null;
    void persistSiteContentToServer(contentToSave, reasonToSend);
  }, 250);
}

function mutateContent(
  updater: (current: FullSiteContent) => FullSiteContent,
  options?: { immediate?: boolean; reason?: string }
): void {
  const next = updater(storeSnapshot.content);
  saveContent(next, options);
}

export function getSiteContentSnapshot(): FullSiteContent {
  return storeSnapshot.content;
}

/** Read-only store lifecycle snapshot for diagnostics and isolation verification. */
export function getSiteStoreState(): {
  status: SiteStoreStatus;
  loadedScope: "none" | "public" | "admin";
  readyScope: "none" | "public" | "admin";
  snapshotsCount: number;
} {
  return {
    status: storeSnapshot.status,
    loadedScope,
    readyScope,
    snapshotsCount: storeSnapshot.snapshots.length,
  };
}

export function useSiteContent() {
  const initialContent = useInitialSiteContent();
  const initialSnapshot = useMemo<SiteStoreSnapshot>(
    () =>
      initialContent
        ? { status: "ready", content: sanitizePublicContent(initialContent), snapshots: [] }
        : SERVER_STORE_SNAPSHOT,
    [initialContent]
  );
  const desiredScope = getDesiredScope();
  const snapshot = useSyncExternalStore(
    subscribeSiteStore,
    () => {
      if (desiredScope === "admin" && readyScope !== "admin") {
        return SERVER_STORE_SNAPSHOT;
      }
      if (desiredScope === "public" && readyScope === "admin") {
        return initialSnapshot;
      }
      return storeSnapshot.status === "hydrating" ? initialSnapshot : getClientStoreSnapshot();
    },
    () => initialSnapshot
  );

  useEffect(() => {
    const scope = getDesiredScope();
    // Seed only after hydration on public routes; scrub admin-scoped data on admin -> public navigation.
    if (scope === "public") {
      if (readyScope === "admin" || loadedScope === "admin") {
        resetAdminScopeToPublic(initialContent);
      } else if (initialContent && readyScope !== "public") {
        storeSnapshot = { status: "ready", content: sanitizePublicContent(initialContent), snapshots: [] };
        emitStoreChange();
      }
    }
    void bootstrapSiteStore(false);
  }, [initialContent]);

  const content = snapshot.content;
  // Public SSR content omits drafts; it must never unlock the admin's full-snapshot editor.
  const isLoaded = snapshot.status !== "hydrating" && (desiredScope !== "admin" || readyScope === "admin");
  const snapshots = snapshot.snapshots;

  const updateHero = (updates: Partial<HeroContent>) => {
    mutateContent((current) => ({ ...current, hero: { ...current.hero, ...updates } }));
  };

  const updateServices = (services: ServiceContent[]) => {
    mutateContent((current) => ({ ...current, services }));
  };

  const addService = (service: Omit<ServiceContent, "id">) => {
    mutateContent((current) => ({
      ...current,
      services: [...current.services, { ...service, id: `service-${Date.now()}` }],
    }));
  };

  const deleteService = (id: string) => {
    mutateContent((current) => ({
      ...current,
      services: current.services.filter((s) => s.id !== id),
    }));
  };

  const updateServicesPage = (updates: Partial<ServicesPageContent>) => {
    mutateContent((current) => {
      const existing = current.servicesPage[0] || DEFAULT_SITE_CONTENT.servicesPage[0];
      return { ...current, servicesPage: [{ ...existing, ...updates }] };
    });
  };

  const updateServicePillars = (servicePillars: EditableServicePillar[]) => {
    mutateContent((current) => ({ ...current, servicePillars }));
  };

  const updateProducts = (products: EditableProduct[]) => {
    mutateContent((current) => ({ ...current, products }));
  };

  const addProcessStep = (step: Omit<ProcessStepContent, "id">) => {
    mutateContent((current) => {
      const existing = current.servicesPage[0] || DEFAULT_SITE_CONTENT.servicesPage[0];
      const newStep: ProcessStepContent = { ...step, id: `ps-${Date.now()}` };
      return {
        ...current,
        servicesPage: [
          { ...existing, processSteps: [...(existing.processSteps || []), newStep] },
        ],
      };
    });
  };

  const deleteProcessStep = (id: string) => {
    mutateContent((current) => {
      const existing = current.servicesPage[0] || DEFAULT_SITE_CONTENT.servicesPage[0];
      return {
        ...current,
        servicesPage: [
          {
            ...existing,
            processSteps: (existing.processSteps || []).filter((s) => s.id !== id),
          },
        ],
      };
    });
  };

  const updateServiceMetrics = (metrics: ServiceMetricContent[]) => {
    mutateContent((current) => {
      const existing = current.servicesPage[0] || DEFAULT_SITE_CONTENT.servicesPage[0];
      return { ...current, servicesPage: [{ ...existing, metrics }] };
    });
  };

  const addServiceMetric = (metric: Omit<ServiceMetricContent, "id">) => {
    mutateContent((current) => {
      const existing = current.servicesPage[0] || DEFAULT_SITE_CONTENT.servicesPage[0];
      const newMetric: ServiceMetricContent = { ...metric, id: `sm-${Date.now()}` };
      return {
        ...current,
        servicesPage: [{ ...existing, metrics: [...(existing.metrics || []), newMetric] }],
      };
    });
  };

  const deleteServiceMetric = (id: string) => {
    mutateContent((current) => {
      const existing = current.servicesPage[0] || DEFAULT_SITE_CONTENT.servicesPage[0];
      return {
        ...current,
        servicesPage: [
          { ...existing, metrics: (existing.metrics || []).filter((m) => m.id !== id) },
        ],
      };
    });
  };

  const updateProjects = (projects: ProjectContent[]) => {
    mutateContent((current) => ({ ...current, projects }), { immediate: true });
  };

  const updateWorkPage = (updates: Partial<WorkPageContent>) => {
    mutateContent((current) => ({ ...current, workPage: { ...current.workPage, ...updates } }));
  };

  const updateAboutPage = (updates: Partial<AboutPageContent>) => {
    mutateContent((current) => ({ ...current, aboutPage: { ...current.aboutPage, ...updates } }));
  };

  const addAboutParagraph = (text: string) => {
    mutateContent((current) => ({
      ...current,
      aboutPage: {
        ...current.aboutPage,
        narrativeParagraphs: [...(current.aboutPage.narrativeParagraphs || []), text],
      },
    }));
  };

  const updateAboutParagraph = (index: number, text: string) => {
    mutateContent((current) => {
      const paragraphs = [...(current.aboutPage.narrativeParagraphs || [])];
      paragraphs[index] = text;
      return {
        ...current,
        aboutPage: { ...current.aboutPage, narrativeParagraphs: paragraphs },
      };
    });
  };

  const deleteAboutParagraph = (index: number) => {
    mutateContent((current) => ({
      ...current,
      aboutPage: {
        ...current.aboutPage,
        narrativeParagraphs: (current.aboutPage.narrativeParagraphs || []).filter(
          (_, i) => i !== index
        ),
      },
    }));
  };

  const updateVisionMission = (updates: Partial<VisionMissionContent>) => {
    mutateContent((current) => ({
      ...current,
      aboutPage: {
        ...current.aboutPage,
        visionMission: { ...current.aboutPage.visionMission, ...updates },
      },
    }));
  };

  const addAboutValue = (val: Omit<AboutValueContent, "id">) => {
    mutateContent((current) => ({
      ...current,
      aboutPage: {
        ...current.aboutPage,
        values: [...(current.aboutPage.values || []), { ...val, id: `val-${Date.now()}` }],
      },
    }));
  };

  const deleteAboutValue = (id: string) => {
    mutateContent((current) => ({
      ...current,
      aboutPage: {
        ...current.aboutPage,
        values: (current.aboutPage.values || []).filter((v) => v.id !== id),
      },
    }));
  };

  const updateContactPage = (updates: Partial<ContactPageContent>) => {
    mutateContent((current) => ({
      ...current,
      contactPage: { ...current.contactPage, ...updates },
      meta: {
        ...current.meta,
        ...(updates.officeAddress !== undefined ? { address: updates.officeAddress } : {}),
        ...(updates.email !== undefined ? { email: updates.email } : {}),
        ...(updates.phone !== undefined ? { phone: updates.phone } : {}),
      },
    }));
  };

  const addContactFaq = (faq: Omit<FAQContent, "id">) => {
    mutateContent((current) => ({
      ...current,
      contactPage: {
        ...current.contactPage,
        faqs: [...(current.contactPage.faqs || []), { ...faq, id: `faq-c-${Date.now()}` }],
      },
    }));
  };

  const deleteContactFaq = (id: string) => {
    mutateContent((current) => ({
      ...current,
      contactPage: {
        ...current.contactPage,
        faqs: (current.contactPage.faqs || []).filter((f) => f.id !== id),
      },
    }));
  };

  const addContactTimeline = (step: Omit<ContactTimelineContent, "id">) => {
    mutateContent((current) => ({
      ...current,
      contactPage: {
        ...current.contactPage,
        timeline: [...(current.contactPage.timeline || []), { ...step, id: `tl-${Date.now()}` }],
      },
    }));
  };

  const updateContactTimeline = (id: string, updates: Partial<ContactTimelineContent>) => {
    mutateContent((current) => ({
      ...current,
      contactPage: {
        ...current.contactPage,
        timeline: (current.contactPage.timeline || []).map((t) =>
          t.id === id ? { ...t, ...updates } : t
        ),
      },
    }));
  };

  const deleteContactTimeline = (id: string) => {
    mutateContent((current) => ({
      ...current,
      contactPage: {
        ...current.contactPage,
        timeline: (current.contactPage.timeline || []).filter((t) => t.id !== id),
      },
    }));
  };

  const updateTestimonials = (testimonials: TestimonialContent[]) => {
    mutateContent((current) => ({ ...current, testimonials }));
  };

  const addTestimonial = (testimonial: Omit<TestimonialContent, "id">) => {
    mutateContent((current) => ({
      ...current,
      testimonials: [
        ...(current.testimonials || []),
        { ...testimonial, id: `test-${Date.now()}` },
      ],
    }));
  };

  const deleteTestimonial = (id: string) => {
    mutateContent((current) => ({
      ...current,
      testimonials: (current.testimonials || []).filter((t) => t.id !== id),
    }));
  };

  const updateCtaBanner = (updates: Partial<CTABannerContent>) => {
    mutateContent((current) => {
      const existing = current.ctaBanner || DEFAULT_SITE_CONTENT.ctaBanner!;
      return { ...current, ctaBanner: { ...existing, ...updates } };
    });
  };

  const updateTechStack = (techUpdates: Partial<TechStackContent>) => {
    mutateContent((current) => ({
      ...current,
      techStack: { ...current.techStack, ...techUpdates },
    }));
  };

  const updateDepthCarousel = (updates: Partial<DepthCarouselConfig>) =>
    updateSection("depthCarousel", DEFAULT_DEPTH_CAROUSEL, updates);

  const updateScrollStack = (updates: Partial<ScrollStackConfig>) => {
    mutateContent((current) => ({
      ...current,
      scrollStack: {
        ...(current.scrollStack || DEFAULT_SCROLL_STACK),
        ...updates,
      },
    }));
  };

  const updateSection = <
    K extends
      | "navbar"
      | "clientsSection"
      | "footer"
      | "backToTop"
      | "depthCarousel"
      | "manifesto"
      | "approach"
      | "workflowStage"
      | "workSection"
      | "designGallery"
      | "testimonialsSection"
      | "engagementBenefits"
      | "latestInsights"
      | "faqIntro",
  >(
    key: K,
    fallback: NonNullable<FullSiteContent[K]>,
    updates: Partial<NonNullable<FullSiteContent[K]>>
  ) => {
    mutateContent((current) => ({
      ...current,
      [key]: {
        ...(current[key] || fallback),
        ...updates,
      },
    }));
  };

  const updateNavbar = (updates: Partial<NavbarConfig>) =>
    updateSection("navbar", DEFAULT_NAVBAR, updates);

  const updateClientsSection = (updates: Partial<ClientsMarqueeConfig>) =>
    updateSection("clientsSection", DEFAULT_CLIENTS_SECTION, updates);

  const updateFooter = (updates: Partial<FooterConfig>) =>
    updateSection("footer", DEFAULT_FOOTER, updates);

  const updateBackToTop = (updates: Partial<BackToTopConfig>) =>
    updateSection("backToTop", DEFAULT_BACK_TO_TOP, updates);

  const updateManifesto = (updates: Partial<ManifestoSectionConfig>) =>
    updateSection("manifesto", DEFAULT_MANIFESTO, updates);

  const updateApproach = (updates: Partial<ApproachSectionConfig>) =>
    updateSection("approach", DEFAULT_APPROACH, updates);

  const updateWorkflowStage = (updates: Partial<WorkflowStageConfig>) =>
    updateSection("workflowStage", DEFAULT_WORKFLOW_STAGE, updates);

  const updateWorkSection = (updates: Partial<WorkSectionConfig>) =>
    updateSection("workSection", DEFAULT_WORK_SECTION, updates);
  const updateDesignGallery = (updates: Partial<DesignGalleryConfig>) =>
    updateSection("designGallery", DEFAULT_DESIGN_GALLERY, updates);

  const updateTestimonialsSection = (updates: Partial<TestimonialsSectionConfig>) =>
    updateSection("testimonialsSection", DEFAULT_TESTIMONIALS_SECTION, updates);

  const updateEngagementBenefits = (updates: Partial<EngagementBenefitsConfig>) =>
    updateSection("engagementBenefits", DEFAULT_ENGAGEMENT_BENEFITS, updates);

  const updateLatestInsights = (updates: Partial<LatestInsightsConfig>) =>
    updateSection("latestInsights", DEFAULT_LATEST_INSIGHTS, updates);

  const updateFaqIntro = (updates: Partial<FaqIntroConfig>) =>
    updateSection("faqIntro", DEFAULT_FAQ_INTRO, updates);

  const updateDriftWall = (updates: Partial<DriftWallConfig>) => {
    mutateContent((current) => ({
      ...current,
      driftWall: {
        ...(current.driftWall || DEFAULT_DRIFT_WALL),
        ...updates,
      },
    }));
  };

  const updateClients = (clients: string[]) => {
    mutateContent((current) => ({ ...current, clients }));
  };

  const updateMeta = (metaUpdates: Partial<SiteMetaContent>) => {
    mutateContent((current) => ({
      ...current,
      meta: { ...current.meta, ...metaUpdates },
    }));
  };

  const updateLegal = (
    legalUpdates: Partial<LegalComplianceContent>,
    options?: { immediate?: boolean; reason?: string }
  ) => {
    mutateContent(
      (current) => ({
        ...current,
        legal: { ...current.legal, ...legalUpdates },
      }),
      options
    );
  };

  const addNavLink = (link: Omit<NavLinkContent, "id">) => {
    mutateContent((current) => ({
      ...current,
      meta: {
        ...current.meta,
        navLinks: [...(current.meta.navLinks || []), { ...link, id: `nav-${Date.now()}` }],
      },
    }));
  };

  const updateNavLink = (id: string, updates: Partial<NavLinkContent>) => {
    mutateContent((current) => ({
      ...current,
      meta: {
        ...current.meta,
        navLinks: (current.meta.navLinks || []).map((l) =>
          l.id === id ? { ...l, ...updates } : l
        ),
      },
    }));
  };

  const deleteNavLink = (id: string) => {
    mutateContent((current) => ({
      ...current,
      meta: {
        ...current.meta,
        navLinks: (current.meta.navLinks || []).filter((l) => l.id !== id),
      },
    }));
  };

  const addFooterCapabilityLink = (link: Omit<NavLinkContent, "id">) => {
    mutateContent((current) => ({
      ...current,
      meta: {
        ...current.meta,
        footerCapabilityLinks: [
          ...(current.meta.footerCapabilityLinks || []),
          { ...link, id: `fcap-${Date.now()}` },
        ],
      },
    }));
  };

  const updateFooterCapabilityLink = (id: string, updates: Partial<NavLinkContent>) => {
    mutateContent((current) => ({
      ...current,
      meta: {
        ...current.meta,
        footerCapabilityLinks: (current.meta.footerCapabilityLinks || []).map((l) =>
          l.id === id ? { ...l, ...updates } : l
        ),
      },
    }));
  };

  const deleteFooterCapabilityLink = (id: string) => {
    mutateContent((current) => ({
      ...current,
      meta: {
        ...current.meta,
        footerCapabilityLinks: (current.meta.footerCapabilityLinks || []).filter(
          (l) => l.id !== id
        ),
      },
    }));
  };

  const addMessage = async (msg: Omit<InboundMessage, "id" | "createdAt" | "read">) => {
    const res = await fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(msg),
    });
    if (!res.ok) {
      throw new Error("Failed to submit inquiry");
    }
  };

  const deleteMessage = (id: string) => {
    const prevMessages = storeSnapshot.content.messages;
    storeSnapshot = {
      ...storeSnapshot,
      content: {
        ...storeSnapshot.content,
        messages: prevMessages.filter((m) => m.id !== id),
      },
    };
    emitStoreChange();
    void (async () => {
      try {
        const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
          method: "DELETE",
          credentials: "same-origin",
        });
        if (!res.ok) {
          storeSnapshot = { ...storeSnapshot, content: { ...storeSnapshot.content, messages: prevMessages } };
          reportStoreFailure("Delete inquiry", res.status, await readErrorDetail(res));
        }
      } catch {
        storeSnapshot = { ...storeSnapshot, content: { ...storeSnapshot.content, messages: prevMessages } };
        reportStoreFailure("Delete inquiry");
      }
    })();
  };

  const markMessageRead = (id: string) => {
    const prevMessages = storeSnapshot.content.messages;
    storeSnapshot = {
      ...storeSnapshot,
      content: {
        ...storeSnapshot.content,
        messages: prevMessages.map((m) =>
          m.id === id ? { ...m, read: true } : m
        ),
      },
    };
    emitStoreChange();
    void (async () => {
      try {
        const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ read: true }),
        });
        if (!res.ok) {
          storeSnapshot = { ...storeSnapshot, content: { ...storeSnapshot.content, messages: prevMessages } };
          reportStoreFailure("Mark inquiry read", res.status, await readErrorDetail(res));
        }
      } catch {
        storeSnapshot = { ...storeSnapshot, content: { ...storeSnapshot.content, messages: prevMessages } };
        reportStoreFailure("Mark inquiry read");
      }
    })();
  };

  const createSnapshot = (name?: string): SiteSnapshot => {
    const label = name || `Revision at ${new Date().toLocaleTimeString()}`;
    const optimistic: SiteSnapshot = {
      id: `snap-pending-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: label,
      timestamp: new Date().toISOString(),
      author: "Administrator",
      content: storeSnapshot.content,
    };
    storeSnapshot = {
      ...storeSnapshot,
      snapshots: [optimistic, ...storeSnapshot.snapshots],
    };
    emitStoreChange();

    void postSnapshotToServer(label).then((ok) => {
      if (!ok) {
        storeSnapshot = {
          ...storeSnapshot,
          snapshots: storeSnapshot.snapshots.filter((s) => s.id !== optimistic.id),
        };
        emitStoreChange();
      }
    });

    return optimistic;
  };

  const restoreSnapshot = (id: string): boolean => {
    const target = storeSnapshot.snapshots.find((s) => s.id === id);
    if (!target) return false;
    const prevContent = storeSnapshot.content;
    storeSnapshot = {
      ...storeSnapshot,
      content: mergeSiteContent(target.content),
    };
    emitStoreChange();

    void (async () => {
      try {
        const res = await fetch(`/api/admin/snapshots/${encodeURIComponent(id)}`, {
          method: "POST",
          credentials: "same-origin",
        });
        if (!res.ok) {
          storeSnapshot = { ...storeSnapshot, content: prevContent };
          reportStoreFailure("Snapshot restore", res.status, await readErrorDetail(res));
          return;
        }
        void bootstrapSiteStore(true);
      } catch (err) {
        console.error("Failed to restore snapshot:", err);
        storeSnapshot = { ...storeSnapshot, content: prevContent };
        reportStoreFailure("Snapshot restore");
      }
    })();
    return true;
  };

  const deleteSnapshot = (id: string) => {
    const prevSnapshots = storeSnapshot.snapshots;
    storeSnapshot = {
      ...storeSnapshot,
      snapshots: prevSnapshots.filter((s) => s.id !== id),
    };
    emitStoreChange();

    void (async () => {
      try {
        const res = await fetch(`/api/admin/snapshots/${encodeURIComponent(id)}`, {
          method: "DELETE",
          credentials: "same-origin",
        });
        if (!res.ok) {
          storeSnapshot = { ...storeSnapshot, snapshots: prevSnapshots };
          reportStoreFailure("Delete snapshot", res.status, await readErrorDetail(res));
        }
      } catch {
        storeSnapshot = { ...storeSnapshot, snapshots: prevSnapshots };
        reportStoreFailure("Delete snapshot");
      }
    })();
  };

  const backupThenSave = (snapshotLabel: string, nextContent: FullSiteContent, reason: string) => {
    // Wait for server backup before overwriting live content so rollback captures pre-change state.
    const prevContent = storeSnapshot.content;
    localRevision += 1;
    storeSnapshot = {
      ...storeSnapshot,
      status: "ready",
      content: nextContent,
      saveStatus: "saving",
      saveError: null,
    };
    emitStoreChange();
    if (typeof window === "undefined") return;
    dispatchSiteContentUpdated(nextContent);
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    pendingReason = undefined;
    void (async () => {
      const backedUp = await postSnapshotToServer(snapshotLabel);
      if (!backedUp) {
        storeSnapshot = { ...storeSnapshot, content: prevContent };
        dispatchSiteContentUpdated(prevContent);
        emitStoreChange();
        return;
      }
      persistSiteContentToServer(nextContent, reason);
    })();
  };

  const exportBackupJSON = (): string => {
    return JSON.stringify(
      {
        version: "4.0.0",
        exportedAt: new Date().toISOString(),
        site: "Factual Technologies",
        content: storeSnapshot.content,
      },
      null,
      2
    );
  };

  const importBackupJSON = (jsonStr: string): { success: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(jsonStr);
      if (!parsed || !parsed.content || !parsed.content.hero) {
        return { success: false, error: "Invalid backup format: missing required content schema." };
      }
      backupThenSave(
        "Pre-import automatic safety backup",
        mergeSiteContent(parsed.content),
        `Imported full site JSON backup (version ${parsed.version || "unknown"})`
      );
      return { success: true };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Invalid JSON syntax";
      return { success: false, error: `JSON Parse Failure: ${msg}` };
    }
  };

  const resetDefaults = () => {
    backupThenSave(
      "Pre-reset automatic backup",
      DEFAULT_SITE_CONTENT,
      "Restored all website pages and sections to baseline defaults"
    );
  };

  const clearSaveError = () => {
    storeSnapshot = { ...storeSnapshot, saveStatus: "idle", saveError: null };
    emitStoreChange();
  };

  return {
    content,
    isLoaded,
    snapshots,
    saveStatus: snapshot.saveStatus ?? "idle",
    saveError: snapshot.saveError ?? null,
    clearSaveError,
    updateHero,
    updateServices,
    addService,
    deleteService,
    updateServicesPage,
    updateServicePillars,
    updateProducts,
    addProcessStep,
    deleteProcessStep,
    updateServiceMetrics,
    addServiceMetric,
    deleteServiceMetric,
    updateProjects,
    updateWorkPage,
    updateAboutPage,
    addAboutParagraph,
    updateAboutParagraph,
    deleteAboutParagraph,
    updateVisionMission,
    addAboutValue,
    deleteAboutValue,
    updateContactPage,
    addContactTimeline,
    updateContactTimeline,
    deleteContactTimeline,
    addContactFaq,
    deleteContactFaq,
    updateTestimonials,
    addTestimonial,
    deleteTestimonial,
    updateCtaBanner,
    updateTechStack,
    updateDepthCarousel,
    updateScrollStack,
    updateDriftWall,
    updateNavbar,
    updateClientsSection,
    updateFooter,
    updateBackToTop,
    updateManifesto,
    updateApproach,
    updateWorkflowStage,
    updateWorkSection,
    updateDesignGallery,
    updateTestimonialsSection,
    updateEngagementBenefits,
    updateLatestInsights,
    updateFaqIntro,
    updateClients,
    updateMeta,
    updateLegal,
    addNavLink,
    updateNavLink,
    deleteNavLink,
    addFooterCapabilityLink,
    updateFooterCapabilityLink,
    deleteFooterCapabilityLink,
    addMessage,
    deleteMessage,
    markMessageRead,
    createSnapshot,
    restoreSnapshot,
    deleteSnapshot,
    exportBackupJSON,
    importBackupJSON,
    resetDefaults,
  };
}
