import { sanitizeSafeUrl } from "@/lib/admin-types";
import type { ProductSpec } from "@/lib/products";
import type { ServicePillarSpec } from "@/lib/seo-pillars";
import {
  DEFAULT_LEGAL_CONTENT,
  type DataPurposeItem,
  type LegalComplianceContent,
} from "@/lib/legal";
import {
  services as defaultServices,
  projects as defaultProjects,
  siteConfig as defaultSiteConfig,
  testimonials as defaultTestimonials,
  processSteps as defaultProcessSteps,
} from "@/lib/data";

export type { DataPurposeItem, LegalComplianceContent };
export type EditableProduct = ProductSpec & { enabled?: boolean };
export type EditableServicePillar = ServicePillarSpec & { enabled?: boolean };

export type HeroMediaType = "none" | "image" | "video";
export type HeroMediaFit = "cover" | "contain" | "fill";
export type HeroMediaPosition = "center" | "top" | "bottom" | "left" | "right";
export type HeroTextTone = "auto" | "light" | "dark";
export type HeroHeightPreset = "compact" | "standard" | "tall" | "full";
export type HeroTextAlign = "left" | "center" | "right";
export type HeroTextVertical = "top" | "center" | "bottom";

export const DEFAULT_HERO_BG = {
  enabled: true,
  mediaType: "none" as HeroMediaType,
  mediaUrl: "",
  mediaAlt: "",
  mediaFit: "cover" as HeroMediaFit,
  mediaPosition: "center" as HeroMediaPosition,
  mediaBgColor: "#ffffff",
  mediaOverlayColor: "#060913",
  mediaOverlay: 45,
  mediaBlur: 0,
  mediaZoom: 100,
  mediaVideoAutoplay: true,
  mediaVideoMuted: true,
  mediaVideoLoop: true,
  heroTextTone: "auto" as HeroTextTone,
  heroHeight: "standard" as HeroHeightPreset,
  heroTextAlign: "center" as HeroTextAlign,
  heroTextVertical: "center" as HeroTextVertical,
  headlineColor: "",
  subtitleColor: "",
  primaryBtnBg: "",
  primaryBtnText: "",
  secondaryBtnBg: "",
  secondaryBtnText: "",
  secondaryBtnBorder: "",
};

export type DepthCarouselTiltDirection = "left" | "right";
export type DepthCarouselEase = "power3.out" | "power2.inOut" | "expo.out" | "back.out" | "none";

export interface DepthCarouselConfig {
  enabled?: boolean;
  headline?: string;
  subtitle?: string;
  ctaText?: string;
  ctaHref?: string;
  cardWidth: number;
  cardHeight: number;
  radius: number;
  tint: string;
  depth: number;
  spread: number;
  tilt: number;
  tiltDirection: DepthCarouselTiltDirection;
  perspective: number;
  visibleCards: number;
  falloff: number;
  blur: number;
  duration: number;
  ease: DepthCarouselEase;
  autoplay: boolean;
  autoplayDelay: number;
  loop: boolean;
  showControls: boolean;
  showIndicators: boolean;
}

export const DEFAULT_DEPTH_CAROUSEL: DepthCarouselConfig = {
  enabled: true,
  headline: "Software Products Built In-House",
  subtitle: "Focused SaaS platforms operating daily across freight, jewellery retail, and hospitality.",
  ctaText: "All products",
  ctaHref: "/products",
  cardWidth: 544,
  cardHeight: 340,
  radius: 18,
  tint: "#05060a",
  depth: 220,
  spread: 135,
  tilt: 22,
  tiltDirection: "right",
  perspective: 1400,
  visibleCards: 4,
  falloff: 0.2,
  blur: 6,
  duration: 700,
  ease: "power3.out",
  autoplay: false,
  autoplayDelay: 3200,
  loop: true,
  showControls: false,
  showIndicators: false,
};

function clampFinite(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}

const HEX_COLOR_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

/** Clamps and normalizes persisted DepthCarousel 3D rail settings cleanly. */
export function sanitizeDepthCarousel(raw?: Partial<DepthCarouselConfig> | null): DepthCarouselConfig {
  const tiltDirection: DepthCarouselTiltDirection =
    raw?.tiltDirection === "left" || raw?.tiltDirection === "right"
      ? raw.tiltDirection
      : DEFAULT_DEPTH_CAROUSEL.tiltDirection;

  const ease: DepthCarouselEase =
    raw?.ease === "power3.out" ||
    raw?.ease === "power2.inOut" ||
    raw?.ease === "expo.out" ||
    raw?.ease === "back.out" ||
    raw?.ease === "none"
      ? raw.ease
      : DEFAULT_DEPTH_CAROUSEL.ease;

  const rawTint = typeof raw?.tint === "string" ? raw.tint.trim() : "";
  const tint = HEX_COLOR_RE.test(rawTint) ? rawTint : DEFAULT_DEPTH_CAROUSEL.tint;

  return {
    enabled: typeof raw?.enabled === "boolean" ? raw.enabled : true,
    headline: typeof raw?.headline === "string" && raw.headline.trim() ? raw.headline.trim().slice(0, 120) : DEFAULT_DEPTH_CAROUSEL.headline,
    subtitle: typeof raw?.subtitle === "string" ? raw.subtitle.trim().slice(0, 280) : DEFAULT_DEPTH_CAROUSEL.subtitle,
    ctaText: typeof raw?.ctaText === "string" ? raw.ctaText.trim().slice(0, 48) : DEFAULT_DEPTH_CAROUSEL.ctaText,
    ctaHref: sanitizeSafeUrl(raw?.ctaHref, DEFAULT_DEPTH_CAROUSEL.ctaHref || "/products"),
    cardWidth: Math.round(clampFinite(raw?.cardWidth, 180, 640, DEFAULT_DEPTH_CAROUSEL.cardWidth)),
    cardHeight: Math.round(clampFinite(raw?.cardHeight, 220, 560, DEFAULT_DEPTH_CAROUSEL.cardHeight)),
    radius: Math.round(clampFinite(raw?.radius, 0, 48, DEFAULT_DEPTH_CAROUSEL.radius)),
    tint,
    depth: Math.round(clampFinite(raw?.depth, 80, 420, DEFAULT_DEPTH_CAROUSEL.depth)),
    spread: Math.round(clampFinite(raw?.spread, 0, 220, DEFAULT_DEPTH_CAROUSEL.spread)),
    tilt: Math.round(clampFinite(raw?.tilt, 0, 60, DEFAULT_DEPTH_CAROUSEL.tilt)),
    tiltDirection,
    perspective: Math.round(clampFinite(raw?.perspective, 600, 2400, DEFAULT_DEPTH_CAROUSEL.perspective)),
    visibleCards: Math.round(clampFinite(raw?.visibleCards, 2, 6, DEFAULT_DEPTH_CAROUSEL.visibleCards)),
    falloff: clampFinite(raw?.falloff, 0.05, 0.5, DEFAULT_DEPTH_CAROUSEL.falloff),
    blur: Math.round(clampFinite(raw?.blur, 0, 16, DEFAULT_DEPTH_CAROUSEL.blur)),
    duration: Math.round(clampFinite(raw?.duration, 200, 1400, DEFAULT_DEPTH_CAROUSEL.duration)),
    ease,
    autoplay: typeof raw?.autoplay === "boolean" ? raw.autoplay : DEFAULT_DEPTH_CAROUSEL.autoplay,
    autoplayDelay: Math.round(clampFinite(raw?.autoplayDelay, 1200, 6000, DEFAULT_DEPTH_CAROUSEL.autoplayDelay)),
    loop: typeof raw?.loop === "boolean" ? raw.loop : DEFAULT_DEPTH_CAROUSEL.loop,
    showControls:
      typeof raw?.showControls === "boolean" ? raw.showControls : DEFAULT_DEPTH_CAROUSEL.showControls,
    showIndicators:
      typeof raw?.showIndicators === "boolean" ? raw.showIndicators : DEFAULT_DEPTH_CAROUSEL.showIndicators,
  };
}

export type ScrollStackPreset = "stack" | "deck" | "pile" | "focus" | "flat";

export interface ScrollStackPresetValues {
  itemDistance: number;
  itemStackDistance: number;
  stackPositionPct: number;
  itemScale: number;
  baseScale: number;
  dimAmount: number;
  blurAmount: number;
  tiltAmount: number;
  rotationAmount: number;
}

export interface ScrollStackConfig extends ScrollStackPresetValues {
  enabled?: boolean;
  headline?: string;
  subtitle?: string;
  ctaText?: string;
  ctaHref?: string;
  cardCtaText?: string;
  preset: ScrollStackPreset;
  holdDistance: number;
  cardHeight: number;
  smoothScroll: boolean;
  snap: boolean;
}

export const SCROLL_STACK_PRESETS: Record<ScrollStackPreset, ScrollStackPresetValues> = {
  stack: {
    itemDistance: 40,
    itemStackDistance: 22,
    stackPositionPct: 12,
    itemScale: 0.05,
    baseScale: 0.8,
    dimAmount: 0.25,
    blurAmount: 0,
    tiltAmount: 0,
    rotationAmount: 0,
  },
  deck: {
    itemDistance: 40,
    itemStackDistance: 30,
    stackPositionPct: 12,
    itemScale: 0.03,
    baseScale: 0.8,
    dimAmount: 0.3,
    blurAmount: 0,
    tiltAmount: 24,
    rotationAmount: 0,
  },
  pile: {
    itemDistance: 40,
    itemStackDistance: 0,
    stackPositionPct: 12,
    itemScale: 0.015,
    baseScale: 0.9,
    dimAmount: 0.12,
    blurAmount: 0,
    tiltAmount: 0,
    rotationAmount: 3,
  },
  focus: {
    itemDistance: 40,
    itemStackDistance: 22,
    stackPositionPct: 12,
    itemScale: 0.06,
    baseScale: 0.8,
    dimAmount: 0.35,
    blurAmount: 3,
    tiltAmount: 0,
    rotationAmount: 0,
  },
  flat: {
    itemDistance: 40,
    itemStackDistance: 40,
    stackPositionPct: 12,
    itemScale: 0,
    baseScale: 0.8,
    dimAmount: 0.15,
    blurAmount: 0,
    tiltAmount: 0,
    rotationAmount: 0,
  },
};

export const DEFAULT_SCROLL_STACK: ScrollStackConfig = {
  enabled: true,
  headline: "Engineering Services",
  subtitle: "Product software, internal AI systems, and cloud infrastructure—clear scope, clean code.",
  ctaText: "All engineering services",
  ctaHref: "/services",
  cardCtaText: "View more",
  preset: "stack",
  itemDistance: 32,
  itemStackDistance: 16,
  stackPositionPct: 12,
  itemScale: 0.03,
  baseScale: 0.85,
  dimAmount: 0.2,
  blurAmount: 0,
  tiltAmount: 0,
  rotationAmount: 0,
  holdDistance: 56,
  cardHeight: 260,
  smoothScroll: false,
  snap: false,
};

/** Clamps and normalizes persisted ScrollStack settings to safe ranges. */
export function sanitizeScrollStack(raw?: Partial<ScrollStackConfig> | null): ScrollStackConfig {
  const preset: ScrollStackPreset =
    raw?.preset === "stack" ||
    raw?.preset === "deck" ||
    raw?.preset === "pile" ||
    raw?.preset === "focus" ||
    raw?.preset === "flat"
      ? raw.preset
      : DEFAULT_SCROLL_STACK.preset;

  return {
    enabled: typeof raw?.enabled === "boolean" ? raw.enabled : true,
    headline: typeof raw?.headline === "string" && raw.headline.trim() ? raw.headline.trim().slice(0, 120) : DEFAULT_SCROLL_STACK.headline,
    subtitle: typeof raw?.subtitle === "string" ? raw.subtitle.trim().slice(0, 280) : DEFAULT_SCROLL_STACK.subtitle,
    ctaText: typeof raw?.ctaText === "string" ? raw.ctaText.trim().slice(0, 48) : DEFAULT_SCROLL_STACK.ctaText,
    ctaHref: sanitizeSafeUrl(raw?.ctaHref, DEFAULT_SCROLL_STACK.ctaHref || "/services"),
    cardCtaText: typeof raw?.cardCtaText === "string" && raw.cardCtaText.trim() ? raw.cardCtaText.trim().slice(0, 32) : DEFAULT_SCROLL_STACK.cardCtaText,
    preset,
    itemDistance: clampFinite(raw?.itemDistance, 0, 200, DEFAULT_SCROLL_STACK.itemDistance),
    itemStackDistance: clampFinite(raw?.itemStackDistance, 0, 60, DEFAULT_SCROLL_STACK.itemStackDistance),
    stackPositionPct: clampFinite(raw?.stackPositionPct, 0, 40, DEFAULT_SCROLL_STACK.stackPositionPct),
    itemScale: clampFinite(raw?.itemScale, 0, 0.15, DEFAULT_SCROLL_STACK.itemScale),
    baseScale: clampFinite(raw?.baseScale, 0.5, 1, DEFAULT_SCROLL_STACK.baseScale),
    dimAmount: clampFinite(raw?.dimAmount, 0, 0.6, DEFAULT_SCROLL_STACK.dimAmount),
    blurAmount: clampFinite(raw?.blurAmount, 0, 8, DEFAULT_SCROLL_STACK.blurAmount),
    tiltAmount: clampFinite(raw?.tiltAmount, 0, 45, DEFAULT_SCROLL_STACK.tiltAmount),
    rotationAmount: clampFinite(raw?.rotationAmount, 0, 10, DEFAULT_SCROLL_STACK.rotationAmount),
    holdDistance: clampFinite(raw?.holdDistance, 0, 300, DEFAULT_SCROLL_STACK.holdDistance),
    cardHeight: clampFinite(raw?.cardHeight, 160, 360, DEFAULT_SCROLL_STACK.cardHeight),
    smoothScroll: typeof raw?.smoothScroll === "boolean" ? raw.smoothScroll : DEFAULT_SCROLL_STACK.smoothScroll,
    snap: typeof raw?.snap === "boolean" ? raw.snap : DEFAULT_SCROLL_STACK.snap,
  };
}

export type DriftWallDirection = "up" | "down";

export interface DriftWallConfig {
  enabled?: boolean;
  headline?: string;
  subtitle?: string;
  overlayColor: string;
  columns: number;
  tileWidth: number;
  tileHeight: number;
  gap: number;
  radius: number;
  direction: DriftWallDirection;
  speed: number;
  variance: number;
  tilt: number;
  turn: number;
  roll: number;
  perspective: number;
  depth: number;
  parallax: number;
  lift: number;
  fade: number;
  dim: number;
  pauseOnHover: boolean;
  grayscale: boolean;
}

export const DEFAULT_DRIFT_WALL: DriftWallConfig = {
  enabled: true,
  headline: "Core Technology Stack",
  subtitle: "Open-source runtimes, cloud primitives, and typed application frameworks chosen for long-term maintenance.",
  overlayColor: "#f1f5f9",
  columns: 5,
  tileWidth: 200,
  tileHeight: 132,
  gap: 18,
  radius: 14,
  direction: "up",
  speed: 42,
  variance: 0.45,
  tilt: 16,
  turn: -14,
  roll: 0,
  perspective: 1200,
  depth: 120,
  parallax: 0.6,
  lift: 64,
  fade: 0.6,
  dim: 0.78,
  pauseOnHover: false,
  grayscale: false,
};

export function sanitizeHexColor(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  return HEX_COLOR_RE.test(trimmed) ? trimmed : fallback;
}

/** Returns true when perceived luminance of a hex color favors light foreground text. */
export function isDarkHexColor(hex: string): boolean {
  const safeHex = sanitizeHexColor(hex, "#ffffff").slice(1);
  const expanded =
    safeHex.length === 3
      ? safeHex
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : safeHex;
  const r = Number.parseInt(expanded.slice(0, 2), 16);
  const g = Number.parseInt(expanded.slice(2, 4), 16);
  const b = Number.parseInt(expanded.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b < 140;
}

/** Converts a 3-, 6-, or 8-digit hex color string into a CSS rgba() string. */
export function hexToRgba(hex: string, alpha: number): string {
  const safeHex = sanitizeHexColor(hex, "#94a3b8").slice(1);
  const expanded =
    safeHex.length === 3
      ? safeHex
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : safeHex;
  const r = Number.parseInt(expanded.slice(0, 2), 16);
  const g = Number.parseInt(expanded.slice(2, 4), 16);
  const b = Number.parseInt(expanded.slice(4, 6), 16);
  const hexAlpha = expanded.length === 8 ? Number.parseInt(expanded.slice(6, 8), 16) / 255 : 1;
  const safeAlpha = clampFinite(alpha, 0, 1, 1);
  const finalAlpha = Math.round(safeAlpha * hexAlpha * 10000) / 10000;
  return `rgba(${r}, ${g}, ${b}, ${finalAlpha})`;
}

/** Returns true when a 3-, 6-, or 8-digit hex background color has light perceived luminance. */
export function isLightHexColor(hex?: string): boolean {
  if (!hex || !HEX_COLOR_RE.test(hex.trim())) return false;
  const safeHex = sanitizeHexColor(hex, "#050814").slice(1);
  const expanded =
    safeHex.length === 3
      ? safeHex
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : safeHex;
  const r = Number.parseInt(expanded.slice(0, 2), 16);
  const g = Number.parseInt(expanded.slice(2, 4), 16);
  const b = Number.parseInt(expanded.slice(4, 6), 16);
  return r * 0.299 + g * 0.587 + b * 0.114 > 155;
}

export type ShapeGridShape = "cross" | "square";

/** Clamps and normalizes persisted DriftWall settings to safe ranges. */
export function sanitizeDriftWall(raw?: Partial<DriftWallConfig> | null): DriftWallConfig {
  const direction: DriftWallDirection =
    raw?.direction === "down" ? "down" : raw?.direction === "up" ? "up" : DEFAULT_DRIFT_WALL.direction;

  return {
    enabled: typeof raw?.enabled === "boolean" ? raw.enabled : true,
    headline: typeof raw?.headline === "string" && raw.headline.trim() ? raw.headline.trim().slice(0, 120) : DEFAULT_DRIFT_WALL.headline,
    subtitle: typeof raw?.subtitle === "string" ? raw.subtitle.trim().slice(0, 280) : DEFAULT_DRIFT_WALL.subtitle,
    overlayColor: sanitizeHexColor(raw?.overlayColor, DEFAULT_DRIFT_WALL.overlayColor),
    columns: Math.round(clampFinite(raw?.columns, 2, 8, DEFAULT_DRIFT_WALL.columns)),
    tileWidth: clampFinite(raw?.tileWidth, 120, 280, DEFAULT_DRIFT_WALL.tileWidth),
    tileHeight: clampFinite(raw?.tileHeight, 90, 220, DEFAULT_DRIFT_WALL.tileHeight),
    gap: clampFinite(raw?.gap, 0, 48, DEFAULT_DRIFT_WALL.gap),
    radius: clampFinite(raw?.radius, 0, 40, DEFAULT_DRIFT_WALL.radius),
    direction,
    speed: clampFinite(raw?.speed, 0, 120, DEFAULT_DRIFT_WALL.speed),
    variance: clampFinite(raw?.variance, 0, 1, DEFAULT_DRIFT_WALL.variance),
    tilt: clampFinite(raw?.tilt, -30, 40, DEFAULT_DRIFT_WALL.tilt),
    turn: clampFinite(raw?.turn, -30, 30, DEFAULT_DRIFT_WALL.turn),
    roll: clampFinite(raw?.roll, -20, 20, DEFAULT_DRIFT_WALL.roll),
    perspective: clampFinite(raw?.perspective, 600, 2400, DEFAULT_DRIFT_WALL.perspective),
    depth: clampFinite(raw?.depth, 0, 400, DEFAULT_DRIFT_WALL.depth),
    parallax: clampFinite(raw?.parallax, 0, 2, DEFAULT_DRIFT_WALL.parallax),
    lift: clampFinite(raw?.lift, 0, 140, DEFAULT_DRIFT_WALL.lift),
    fade: clampFinite(raw?.fade, 0, 1, DEFAULT_DRIFT_WALL.fade),
    dim: clampFinite(raw?.dim, 0.15, 1, DEFAULT_DRIFT_WALL.dim),
    pauseOnHover: typeof raw?.pauseOnHover === "boolean" ? raw.pauseOnHover : DEFAULT_DRIFT_WALL.pauseOnHover,
    grayscale: typeof raw?.grayscale === "boolean" ? raw.grayscale : DEFAULT_DRIFT_WALL.grayscale,
  };
}

export type ManifestoBadgeTone = "cobalt" | "slate" | "indigo";

export interface ManifestoBadgeItem {
  id: string;
  text: string;
  tone: ManifestoBadgeTone;
  rotateDeg: number;
}

export interface ManifestoMetricItem {
  id: string;
  value: string;
  label: string;
}

export interface ManifestoSectionConfig {
  enabled: boolean;
  statement: string;
  pinScrollHeightVh: number;
  showBadges: boolean;
  badges: ManifestoBadgeItem[];
  showMetrics: boolean;
  metrics: ManifestoMetricItem[];
}

export const DEFAULT_MANIFESTO: ManifestoSectionConfig = {
  enabled: true,
  statement:
    "As an independent engineering studio, we go beyond shipping isolated tickets. We architect, build, and harden software systems that remove bottlenecks, eliminate downtime, and deliver long-term ownership for your business.",
  pinScrollHeightVh: 165,
  showBadges: true,
  badges: [
    { id: "mb-1", text: "Systems over templates", tone: "cobalt", rotateDeg: -4 },
    { id: "mb-2", text: "Direct repo ownership", tone: "indigo", rotateDeg: 3 },
    { id: "mb-3", text: "Zero brittle shortcuts", tone: "slate", rotateDeg: -3 },
  ],
  showMetrics: true,
  metrics: [
    { id: "mm-1", value: "3", label: "In-House SaaS Products" },
    { id: "mm-2", value: "99.9%", label: "Target Uptime Architecture" },
    { id: "mm-3", value: "4 hrs", label: "Engineering Lead Response" },
    { id: "mm-4", value: "100%", label: "Client Codebase Ownership" },
  ],
};

export type ApproachCardTheme = "light" | "dark";
export type ApproachVisualKind = "timeline" | "repo" | "cursors" | "chart";

export interface ApproachCardItem {
  id: string;
  title: string;
  subtitle: string;
  badgeText: string;
  metricValue: string;
  metricLabel: string;
  theme: ApproachCardTheme;
  visualKind: ApproachVisualKind;
}

export interface ApproachSectionConfig {
  enabled: boolean;
  eyebrow: string;
  headline: string;
  gradientHighlight: string;
  subtitle: string;
  trackScrollVh: number;
  cards: ApproachCardItem[];
}

export const DEFAULT_APPROACH: ApproachSectionConfig = {
  enabled: true,
  eyebrow: "Your Engineering Partner",
  headline: "Senior teams engineered to ship, harden, and scale faster.",
  gradientHighlight: "scale faster.",
  subtitle:
    "Streamlined technical workflows, direct pull requests inside your repository, and reliable staging releases without agency drag.",
  trackScrollVh: 340,
  cards: [
    {
      id: "ap-1",
      title: "Ship Production Releases in Weeks",
      subtitle:
        "Architecture validation, database schemas, and incremental staging deployments designed for predictable launch timelines.",
      badgeText: "Weekly Staging",
      metricValue: "4 Phases",
      metricLabel: "Spec to production rollout",
      theme: "light",
      visualKind: "timeline",
    },
    {
      id: "ap-2",
      title: "Embedded With Zero Layers",
      subtitle:
        "Senior engineers commit directly in your GitHub, Slack, and issue trackers—zero account managers filtering technical context.",
      badgeText: "Direct Repo Access",
      metricValue: "0 Layers",
      metricLabel: "Direct principal engineer comms",
      theme: "dark",
      visualKind: "repo",
    },
    {
      id: "ap-3",
      title: "Scale Capacity Around Priorities",
      subtitle:
        "Expand or focus cross-functional backend, frontend, cloud, and AI specialists around your evolving roadmap without hiring cycles.",
      badgeText: "Multi-Discipline",
      metricValue: "Sync Live",
      metricLabel: "Architecture, backend, cloud & UI",
      theme: "light",
      visualKind: "cursors",
    },
    {
      id: "ap-4",
      title: "Built for Measurable Uptime",
      subtitle:
        "Typed contracts, automated query tuning, and observable telemetry keep throughput predictable under real production traffic.",
      badgeText: "Observability",
      metricValue: "99.9%",
      metricLabel: "Production availability target",
      theme: "dark",
      visualKind: "chart",
    },
  ],
};

export interface WorkflowMiniCard {
  label: string;
  value: string;
  status: string;
}

export interface WorkflowTabItem {
  id: string;
  tabLabel: string;
  title: string;
  description: string;
  icon: string;
  tools: string[];
  ctaText: string;
  ctaHref: string;
  cards: WorkflowMiniCard[];
}

export interface WorkflowStageConfig {
  enabled: boolean;
  headline: string;
  gradientHighlight: string;
  subtitle: string;
  pinScrollVh: number;
  tabs: WorkflowTabItem[];
}

export const DEFAULT_WORKFLOW_STAGE: WorkflowStageConfig = {
  enabled: true,
  headline: "Precision Software, Accelerated by AI and Senior Craft",
  gradientHighlight: "AI and Senior Craft",
  subtitle:
    "We use modern AI tooling to speed up exploration and automated verification, while senior engineers own architecture, security, and maintainability.",
  pinScrollVh: 320,
  tabs: [
    {
      id: "wf-discover",
      tabLabel: "Discover",
      title: "Discover & Scope",
      description:
        "We audit bottlenecks in your legacy workflows, map data schemas, and define testable engineering milestones before writing code.",
      icon: "compass",
      tools: ["Claude", "OpenAI", "Perplexity", "PostgreSQL"],
      ctaText: "Book an Architecture Review",
      ctaHref: "/contact",
      cards: [
        { label: "Domain Boundaries", value: "Scoped", status: "Ready" },
        { label: "Latency Hotspots", value: "3 Mapped", status: "Verified" },
        { label: "Delivery Blueprint", value: "Bi-weekly", status: "Approved" },
      ],
    },
    {
      id: "wf-design",
      tabLabel: "Architect",
      title: "Architect & Design",
      description:
        "We formalize API contracts, UI component systems, permission scopes, and multi-tenant data models built for long-term clarity.",
      icon: "layers",
      tools: ["Figma", "Claude", "Gemini", "Next.js"],
      ctaText: "Explore Capabilities",
      ctaHref: "/services",
      cards: [
        { label: "Visual Direction", value: "Aa Editorial", status: "Tokens" },
        { label: "API Contracts", value: "OpenAPI + TS", status: "Typed" },
        { label: "Component System", value: "Accessible", status: "WCAG AA" },
      ],
    },
    {
      id: "wf-build",
      tabLabel: "Build",
      title: "Build & Integrate",
      description:
        "Clean pull requests shipped directly inside your repository with integration suites, CI guardrails, and zero vendor lock-in.",
      icon: "code",
      tools: ["Cursor", "Claude Code", "Supabase", "Shadcn / UI"],
      ctaText: "View Engineering Work",
      ctaHref: "/work",
      cards: [
        { label: "Repository Ownership", value: "100% Client", status: "Active" },
        { label: "CI & Security Checks", value: "Automated", status: "Passing" },
        { label: "Staging Deployments", value: "Weekly", status: "Live" },
      ],
    },
    {
      id: "wf-optimize",
      tabLabel: "Optimize",
      title: "Optimize & Scale",
      description:
        "Continuous query profiling, RAG permission evals, and observability tuning turn slow prototypes into durable revenue infrastructure.",
      icon: "gauge",
      tools: ["OpenAI", "LangChain", "Hugging Face", "Datadog"],
      ctaText: "Start Optimization Sprint",
      ctaHref: "/contact",
      cards: [
        { label: "P95 Query Latency", value: "-64%", status: "Indexed" },
        { label: "Cache Hit Rate", value: "96.4%", status: "Edge" },
        { label: "Infra Runbooks", value: "IaC Ready", status: "Audited" },
      ],
    },
  ],
};

export interface TestimonialsSectionConfig {
  enabled: boolean;
  headline: string;
  gradientHighlight: string;
  subtitle: string;
  autoplay: boolean;
  autoplayIntervalSec: number;
}

export const DEFAULT_TESTIMONIALS_SECTION: TestimonialsSectionConfig = {
  enabled: true,
  headline: "What Engineering Leaders Say About Factual",
  gradientHighlight: "About Factual",
  subtitle: "Feedback from product founders and engineering heads running systems we shipped together.",
  autoplay: true,
  autoplayIntervalSec: 6,
};

export interface EngagementBenefitItem {
  id: string;
  title: string;
  task?: string;
  description: string;
  icon: "calendar" | "bolt" | "shield" | "layers";
  color?: string;
}

export interface EngagementBenefitsConfig {
  enabled: boolean;
  headline: string;
  gradientHighlight: string;
  subtitle: string;
  ctaText: string;
  ctaHref: string;
  relayLabel?: string;
  width?: number;
  spacing?: number;
  duration?: number;
  showTasks?: boolean;
  colored?: boolean;
  disabled?: boolean;
  items: EngagementBenefitItem[];
}

export const DEFAULT_ENGAGEMENT_BENEFITS: EngagementBenefitsConfig = {
  enabled: true,
  headline: "Predictable Engineering Support as You Scale",
  gradientHighlight: "as You Scale",
  subtitle:
    "Plug senior full-stack, cloud, and AI engineers directly into your release cadence with transparent scope and weekly accountability.",
  ctaText: "Discuss engagement model",
  ctaHref: "/contact",
  relayLabel: "Scale Hub",
  width: 500,
  spacing: 40,
  duration: 1120,
  showTasks: true,
  colored: true,
  disabled: false,
  items: [
    {
      id: "eb-1",
      title: "Clear Milestone Billing",
      task: "Fixed-scope milestones",
      description: "Predictable sprint or fixed-scope commitments with transparent engineering breakdown and zero surprise change orders.",
      icon: "calendar",
      color: "#2563eb",
    },
    {
      id: "eb-2",
      title: "Weekly Working Builds",
      task: "Live staging builds weekly",
      description: "Review tangible code, live staging previews, and passing automated tests every week instead of status slide decks.",
      icon: "bolt",
      color: "#0f172a",
    },
    {
      id: "eb-3",
      title: "Principal Standards",
      task: "TypeScript & security guardrails",
      description: "Clean TypeScript interfaces, query profiling, and security guardrails baked in from day one by experienced systems leads.",
      icon: "shield",
      color: "#334155",
    },
    {
      id: "eb-4",
      title: "Flexible Roadmap Capacity",
      task: "Elastic launch & migration pods",
      description: "Scale pod bandwidth up during flagship launches or legacy migrations, then transition cleanly to your internal team.",
      icon: "layers",
      color: "#1e293b",
    },
  ],
};

export interface LatestInsightsConfig {
  enabled: boolean;
  headline: string;
  gradientHighlight: string;
  subtitle: string;
  ctaText: string;
  maxCount: number;
}

export const DEFAULT_LATEST_INSIGHTS: LatestInsightsConfig = {
  enabled: true,
  headline: "Architecture Notes & Engineering Guides",
  gradientHighlight: "Engineering Guides",
  subtitle: "Practical benchmarks, production migrations, and implementation writeups straight from our build logs.",
  ctaText: "View all articles",
  maxCount: 3,
};

export interface FaqIntroConfig {
  enabled?: boolean;
  items?: FAQContent[];
  headline: string;
  gradientHighlight: string;
  subtitle: string;
  showIntroCard: boolean;
  cardEyebrow: string;
  cardTitle: string;
  cardRole: string;
  ctaHref: string;
}

export const DEFAULT_FAQ_INTRO: FaqIntroConfig = {
  enabled: true,
  headline: "Got Questions? We've Got Answers",
  gradientHighlight: "We've Got Answers",
  subtitle: "Code ownership, engagement timelines, and direct collaboration with our Kutch, Gujarat engineering team.",
  showIntroCard: true,
  cardEyebrow: "Let's Talk",
  cardTitle: "Book an Intro Call",
  cardRole: "Engineering Lead · Factual Technologies",
  ctaHref: "/contact",
};

export interface WorkSectionConfig {
  enabled: boolean;
  headline: string;
  gradientHighlight: string;
  subtitle: string;
  ctaText: string;
  ctaHref: string;
  cardCtaText: string;
  trackScrollPerCardVh: number;
}

export const DEFAULT_WORK_SECTION: WorkSectionConfig = {
  enabled: true,
  headline: "Featured Case Studies Driving Strong Product Growth",
  gradientHighlight: "Product Growth",
  subtitle:
    "Explore production engineering projects where clean architecture, speed, and domain craft helped teams scale reliably.",
  ctaText: "View all case studies",
  ctaHref: "/work",
  cardCtaText: "Read case study",
  trackScrollPerCardVh: 80,
};

/** Clamps and normalizes persisted Manifesto settings cleanly. */
export function sanitizeManifesto(raw?: Partial<ManifestoSectionConfig> | null): ManifestoSectionConfig {
  const badgesSource = Array.isArray(raw?.badges) && raw.badges.length > 0 ? raw.badges : DEFAULT_MANIFESTO.badges;
  const metricsSource = Array.isArray(raw?.metrics) && raw.metrics.length > 0 ? raw.metrics : DEFAULT_MANIFESTO.metrics;

  return {
    enabled: typeof raw?.enabled === "boolean" ? raw.enabled : DEFAULT_MANIFESTO.enabled,
    statement: typeof raw?.statement === "string" && raw.statement.trim() ? raw.statement : DEFAULT_MANIFESTO.statement,
    pinScrollHeightVh: clampFinite(raw?.pinScrollHeightVh, 110, 240, DEFAULT_MANIFESTO.pinScrollHeightVh),
    showBadges: typeof raw?.showBadges === "boolean" ? raw.showBadges : DEFAULT_MANIFESTO.showBadges,
    badges: badgesSource.slice(0, 4).map((b, i) => ({
      id: b?.id || `mb-${i + 1}`,
      text: typeof b?.text === "string" && b.text.trim() ? b.text : DEFAULT_MANIFESTO.badges[i % DEFAULT_MANIFESTO.badges.length].text,
      tone: b?.tone === "cobalt" || b?.tone === "slate" || b?.tone === "indigo" ? b.tone : "cobalt",
      rotateDeg: clampFinite(b?.rotateDeg, -12, 12, 0),
    })),
    showMetrics: typeof raw?.showMetrics === "boolean" ? raw.showMetrics : DEFAULT_MANIFESTO.showMetrics,
    metrics: metricsSource.slice(0, 6).map((m, i) => ({
      id: m?.id || `mm-${i + 1}`,
      value: typeof m?.value === "string" && m.value.trim() ? m.value : "—",
      label: typeof m?.label === "string" && m.label.trim() ? m.label : "Metric",
    })),
  };
}

/** Clamps and normalizes persisted Horizontal Approach settings cleanly. */
export function sanitizeApproach(raw?: Partial<ApproachSectionConfig> | null): ApproachSectionConfig {
  const cardsSource = Array.isArray(raw?.cards) && raw.cards.length > 0 ? raw.cards : DEFAULT_APPROACH.cards;

  return {
    enabled: typeof raw?.enabled === "boolean" ? raw.enabled : DEFAULT_APPROACH.enabled,
    eyebrow: typeof raw?.eyebrow === "string" ? raw.eyebrow : DEFAULT_APPROACH.eyebrow,
    headline: typeof raw?.headline === "string" && raw.headline.trim() ? raw.headline : DEFAULT_APPROACH.headline,
    gradientHighlight: typeof raw?.gradientHighlight === "string" ? raw.gradientHighlight : DEFAULT_APPROACH.gradientHighlight,
    subtitle: typeof raw?.subtitle === "string" ? raw.subtitle : DEFAULT_APPROACH.subtitle,
    trackScrollVh: clampFinite(raw?.trackScrollVh, 240, 460, DEFAULT_APPROACH.trackScrollVh),
    cards: cardsSource.slice(0, 6).map((c, i) => {
      const fallback = DEFAULT_APPROACH.cards[i % DEFAULT_APPROACH.cards.length];
      return {
        id: c?.id || fallback.id,
        title: typeof c?.title === "string" && c.title.trim() ? c.title : fallback.title,
        subtitle: typeof c?.subtitle === "string" ? c.subtitle : fallback.subtitle,
        badgeText: typeof c?.badgeText === "string" ? c.badgeText : fallback.badgeText,
        metricValue: typeof c?.metricValue === "string" ? c.metricValue : fallback.metricValue,
        metricLabel: typeof c?.metricLabel === "string" ? c.metricLabel : fallback.metricLabel,
        theme: c?.theme === "light" || c?.theme === "dark" ? c.theme : fallback.theme,
        visualKind:
          c?.visualKind === "timeline" ||
          c?.visualKind === "repo" ||
          c?.visualKind === "cursors" ||
          c?.visualKind === "chart"
            ? c.visualKind
            : fallback.visualKind,
      };
    }),
  };
}

/** Clamps and normalizes persisted 4-tab WorkflowStage settings cleanly. */
export function sanitizeWorkflowStage(raw?: Partial<WorkflowStageConfig> | null): WorkflowStageConfig {
  const tabsSource = Array.isArray(raw?.tabs) && raw.tabs.length > 0 ? raw.tabs : DEFAULT_WORKFLOW_STAGE.tabs;

  return {
    enabled: typeof raw?.enabled === "boolean" ? raw.enabled : DEFAULT_WORKFLOW_STAGE.enabled,
    headline: typeof raw?.headline === "string" && raw.headline.trim() ? raw.headline : DEFAULT_WORKFLOW_STAGE.headline,
    gradientHighlight: typeof raw?.gradientHighlight === "string" ? raw.gradientHighlight : DEFAULT_WORKFLOW_STAGE.gradientHighlight,
    subtitle: typeof raw?.subtitle === "string" ? raw.subtitle : DEFAULT_WORKFLOW_STAGE.subtitle,
    pinScrollVh: clampFinite(raw?.pinScrollVh, 200, 460, DEFAULT_WORKFLOW_STAGE.pinScrollVh),
    tabs: tabsSource.slice(0, 6).map((tab, i) => {
      const fallback = DEFAULT_WORKFLOW_STAGE.tabs[i % DEFAULT_WORKFLOW_STAGE.tabs.length];
      const cardsSource = Array.isArray(tab?.cards) && tab.cards.length > 0 ? tab.cards : fallback.cards;
      return {
        id: tab?.id || fallback.id,
        tabLabel: typeof tab?.tabLabel === "string" && tab.tabLabel.trim() ? tab.tabLabel : fallback.tabLabel,
        title: typeof tab?.title === "string" && tab.title.trim() ? tab.title : fallback.title,
        description: typeof tab?.description === "string" ? tab.description : fallback.description,
        icon: typeof tab?.icon === "string" && tab.icon.trim() ? tab.icon : fallback.icon,
        tools: Array.isArray(tab?.tools) && tab.tools.length > 0 ? tab.tools.map(String) : fallback.tools,
        ctaText: typeof tab?.ctaText === "string" && tab.ctaText.trim() ? tab.ctaText : fallback.ctaText,
        ctaHref: sanitizeSafeUrl(tab?.ctaHref, fallback.ctaHref),
        cards: cardsSource.slice(0, 3).map((card, j) => ({
          label: typeof card?.label === "string" ? card.label : fallback.cards[j % fallback.cards.length].label,
          value: typeof card?.value === "string" ? card.value : fallback.cards[j % fallback.cards.length].value,
          status: typeof card?.status === "string" ? card.status : fallback.cards[j % fallback.cards.length].status,
        })),
      };
    }),
  };
}

/** Clamps and normalizes persisted Testimonials section settings cleanly. */
export function sanitizeTestimonialsSection(
  raw?: Partial<TestimonialsSectionConfig> | null
): TestimonialsSectionConfig {
  return {
    enabled: typeof raw?.enabled === "boolean" ? raw.enabled : DEFAULT_TESTIMONIALS_SECTION.enabled,
    headline: typeof raw?.headline === "string" && raw.headline.trim() ? raw.headline : DEFAULT_TESTIMONIALS_SECTION.headline,
    gradientHighlight: typeof raw?.gradientHighlight === "string" ? raw.gradientHighlight : DEFAULT_TESTIMONIALS_SECTION.gradientHighlight,
    subtitle: typeof raw?.subtitle === "string" ? raw.subtitle : DEFAULT_TESTIMONIALS_SECTION.subtitle,
    autoplay: typeof raw?.autoplay === "boolean" ? raw.autoplay : DEFAULT_TESTIMONIALS_SECTION.autoplay,
    autoplayIntervalSec: clampFinite(raw?.autoplayIntervalSec, 3, 15, DEFAULT_TESTIMONIALS_SECTION.autoplayIntervalSec),
  };
}

/** Clamps and normalizes persisted Engagement Benefits & AgentRelay settings cleanly. */
export function sanitizeEngagementBenefits(
  raw?: Partial<EngagementBenefitsConfig> | null
): EngagementBenefitsConfig {
  const itemsSource = Array.isArray(raw?.items) && raw.items.length > 0 ? raw.items : DEFAULT_ENGAGEMENT_BENEFITS.items;
  const legacyHeadline = "Predictable Engineering Support as You Scale, Seamlessly";
  const legacyHighlight = "Scale, Seamlessly";
  const rawHeadline =
    typeof raw?.headline === "string" && raw.headline.trim()
      ? raw.headline
      : DEFAULT_ENGAGEMENT_BENEFITS.headline;
  const rawHighlight =
    typeof raw?.gradientHighlight === "string"
      ? raw.gradientHighlight
      : DEFAULT_ENGAGEMENT_BENEFITS.gradientHighlight;
  return {
    enabled: typeof raw?.enabled === "boolean" ? raw.enabled : DEFAULT_ENGAGEMENT_BENEFITS.enabled,
    headline:
      rawHeadline.trim() === legacyHeadline
        ? DEFAULT_ENGAGEMENT_BENEFITS.headline
        : rawHeadline,
    gradientHighlight:
      rawHighlight.trim() === legacyHighlight
        ? DEFAULT_ENGAGEMENT_BENEFITS.gradientHighlight
        : rawHighlight,
    subtitle: typeof raw?.subtitle === "string" ? raw.subtitle : DEFAULT_ENGAGEMENT_BENEFITS.subtitle,
    ctaText: typeof raw?.ctaText === "string" ? raw.ctaText : DEFAULT_ENGAGEMENT_BENEFITS.ctaText,
    ctaHref: sanitizeSafeUrl(raw?.ctaHref, DEFAULT_ENGAGEMENT_BENEFITS.ctaHref),
    relayLabel:
      typeof raw?.relayLabel === "string"
        ? raw.relayLabel.slice(0, 32)
        : DEFAULT_ENGAGEMENT_BENEFITS.relayLabel,
    width: Math.round(clampFinite(raw?.width, 270, 500, DEFAULT_ENGAGEMENT_BENEFITS.width ?? 500)),
    spacing: Math.round(clampFinite(raw?.spacing, 4, 40, DEFAULT_ENGAGEMENT_BENEFITS.spacing ?? 40)),
    duration: Math.round(clampFinite(raw?.duration, 0, 2000, DEFAULT_ENGAGEMENT_BENEFITS.duration ?? 1120)),
    showTasks:
      typeof raw?.showTasks === "boolean" ? raw.showTasks : DEFAULT_ENGAGEMENT_BENEFITS.showTasks,
    colored: typeof raw?.colored === "boolean" ? raw.colored : DEFAULT_ENGAGEMENT_BENEFITS.colored,
    disabled: typeof raw?.disabled === "boolean" ? raw.disabled : DEFAULT_ENGAGEMENT_BENEFITS.disabled,
    items: itemsSource.slice(0, 6).map((item, i) => {
      const fallback = DEFAULT_ENGAGEMENT_BENEFITS.items[i % DEFAULT_ENGAGEMENT_BENEFITS.items.length];
      const legacyPaletteMap: Record<string, string> = {
        "#0d9488": "#0f172a",
        "#7c3aed": "#334155",
        "#ea580c": "#1e293b",
      };
      const rawColor =
        typeof item?.color === "string" && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(item.color.trim())
          ? item.color.trim().toLowerCase()
          : fallback.color;
      const safeColor = rawColor ? (legacyPaletteMap[rawColor] ?? rawColor) : fallback.color;
      return {
        id: item?.id || fallback.id,
        title: typeof item?.title === "string" && item.title.trim() ? item.title : fallback.title,
        task:
          typeof item?.task === "string"
            ? item.task.slice(0, 80)
            : fallback.task,
        description: typeof item?.description === "string" ? item.description : fallback.description,
        icon:
          item?.icon === "calendar" || item?.icon === "bolt" || item?.icon === "shield" || item?.icon === "layers"
            ? item.icon
            : fallback.icon,
        color: safeColor,
      };
    }),
  };
}

/** Clamps and normalizes persisted Latest Insights settings cleanly. */
export function sanitizeLatestInsights(raw?: Partial<LatestInsightsConfig> | null): LatestInsightsConfig {
  return {
    enabled: typeof raw?.enabled === "boolean" ? raw.enabled : DEFAULT_LATEST_INSIGHTS.enabled,
    headline: typeof raw?.headline === "string" && raw.headline.trim() ? raw.headline : DEFAULT_LATEST_INSIGHTS.headline,
    gradientHighlight: typeof raw?.gradientHighlight === "string" ? raw.gradientHighlight : DEFAULT_LATEST_INSIGHTS.gradientHighlight,
    subtitle: typeof raw?.subtitle === "string" ? raw.subtitle : DEFAULT_LATEST_INSIGHTS.subtitle,
    ctaText: typeof raw?.ctaText === "string" && raw.ctaText.trim() ? raw.ctaText : DEFAULT_LATEST_INSIGHTS.ctaText,
    maxCount: Math.round(clampFinite(raw?.maxCount, 3, 6, DEFAULT_LATEST_INSIGHTS.maxCount)),
  };
}

/** Normalizes persisted FAQ Intro Call card settings cleanly. */
export function sanitizeFaqIntro(raw?: Partial<FaqIntroConfig> | null): FaqIntroConfig {
  const sanitizedItems = Array.isArray(raw?.items)
    ? raw.items
        .filter((f): f is FAQContent => Boolean(f && typeof f === "object"))
        .map((f, idx) => ({
          id: typeof f.id === "string" && f.id.trim() ? f.id.trim().slice(0, 64) : `hfaq-${idx + 1}`,
          q: typeof f.q === "string" ? f.q.trim().slice(0, 300) : "",
          a: typeof f.a === "string" ? f.a.trim().slice(0, 2000) : "",
        }))
        .filter((f) => f.q.length > 0 || f.a.length > 0)
    : undefined;
  return {
    enabled: typeof raw?.enabled === "boolean" ? raw.enabled : true,
    ...(sanitizedItems !== undefined ? { items: sanitizedItems } : {}),
    headline: typeof raw?.headline === "string" && raw.headline.trim() ? raw.headline : DEFAULT_FAQ_INTRO.headline,
    gradientHighlight: typeof raw?.gradientHighlight === "string" ? raw.gradientHighlight : DEFAULT_FAQ_INTRO.gradientHighlight,
    subtitle: typeof raw?.subtitle === "string" ? raw.subtitle : DEFAULT_FAQ_INTRO.subtitle,
    showIntroCard: typeof raw?.showIntroCard === "boolean" ? raw.showIntroCard : DEFAULT_FAQ_INTRO.showIntroCard,
    cardEyebrow: typeof raw?.cardEyebrow === "string" ? raw.cardEyebrow : DEFAULT_FAQ_INTRO.cardEyebrow,
    cardTitle: typeof raw?.cardTitle === "string" && raw.cardTitle.trim() ? raw.cardTitle : DEFAULT_FAQ_INTRO.cardTitle,
    cardRole: typeof raw?.cardRole === "string" ? raw.cardRole : DEFAULT_FAQ_INTRO.cardRole,
    ctaHref: sanitizeSafeUrl(raw?.ctaHref, DEFAULT_FAQ_INTRO.ctaHref),
  };
}

/** Clamps and normalizes persisted Featured Case Studies deck settings cleanly. */
export function sanitizeWorkSection(raw?: Partial<WorkSectionConfig> | null): WorkSectionConfig {
  return {
    enabled: typeof raw?.enabled === "boolean" ? raw.enabled : DEFAULT_WORK_SECTION.enabled,
    headline:
      typeof raw?.headline === "string" && raw.headline.trim()
        ? raw.headline
        : DEFAULT_WORK_SECTION.headline,
    gradientHighlight:
      typeof raw?.gradientHighlight === "string"
        ? raw.gradientHighlight
        : DEFAULT_WORK_SECTION.gradientHighlight,
    subtitle: typeof raw?.subtitle === "string" ? raw.subtitle : DEFAULT_WORK_SECTION.subtitle,
    ctaText:
      typeof raw?.ctaText === "string" && raw.ctaText.trim()
        ? raw.ctaText
        : DEFAULT_WORK_SECTION.ctaText,
    ctaHref: sanitizeSafeUrl(raw?.ctaHref, DEFAULT_WORK_SECTION.ctaHref),
    cardCtaText:
      typeof raw?.cardCtaText === "string" && raw.cardCtaText.trim()
        ? raw.cardCtaText
        : DEFAULT_WORK_SECTION.cardCtaText,
    trackScrollPerCardVh: Math.round(
      clampFinite(raw?.trackScrollPerCardVh, 50, 120, DEFAULT_WORK_SECTION.trackScrollPerCardVh)
    ),
  };
}

export type MasonryPreset = "gallery" | "spotlight" | "tilt" | "burst" | "mosaic" | "parallax";
export type MasonryColumnsMode = "auto" | 2 | 3 | 4 | 5 | 6;
export type MasonryAnimateFrom = "bottom" | "top" | "left" | "right" | "center" | "random" | "none";
export type MasonryHoverEffect = "zoom" | "lift" | "tilt" | "none";
export type MasonryCaptionsMode = "hover" | "always" | "none";

export interface DesignGalleryItem {
  id: string;
  img: string;
  width: number;
  height: number;
  title: string;
  description: string;
  url?: string;
}

export type MasonryPresetValues = Omit<
  DesignGalleryConfig,
  "enabled" | "headline" | "gradientHighlight" | "subtitle" | "preset" | "items"
>;

export interface DesignGalleryConfig {
  enabled: boolean;
  headline: string;
  gradientHighlight: string;
  subtitle: string;
  preset: MasonryPreset;
  columns: MasonryColumnsMode;
  animateFrom: MasonryAnimateFrom;
  hoverEffect: MasonryHoverEffect;
  captions: MasonryCaptionsMode;
  columnWidth: number;
  gap: number;
  radius: number;
  stagger: number;
  duration: number;
  bounce: number;
  parallax: number;
  blurToFocus: boolean;
  focusOnHover: boolean;
  lightbox: boolean;
  draggable: boolean;
  revealOnScroll: boolean;
  items: DesignGalleryItem[];
}

export const MASONRY_PRESETS: Record<MasonryPreset, MasonryPresetValues> = {
  gallery: {
    columns: "auto",
    animateFrom: "bottom",
    hoverEffect: "zoom",
    captions: "hover",
    columnWidth: 260,
    gap: 14,
    radius: 14,
    stagger: 0.05,
    duration: 0.6,
    bounce: 0.15,
    parallax: 0,
    blurToFocus: true,
    focusOnHover: false,
    lightbox: true,
    draggable: true,
    revealOnScroll: true,
  },
  spotlight: {
    columns: 3,
    animateFrom: "center",
    hoverEffect: "lift",
    captions: "hover",
    columnWidth: 280,
    gap: 18,
    radius: 16,
    stagger: 0.06,
    duration: 0.7,
    bounce: 0.2,
    parallax: 0,
    blurToFocus: true,
    focusOnHover: true,
    lightbox: true,
    draggable: true,
    revealOnScroll: true,
  },
  tilt: {
    columns: 3,
    animateFrom: "bottom",
    hoverEffect: "tilt",
    captions: "hover",
    columnWidth: 260,
    gap: 16,
    radius: 16,
    stagger: 0.05,
    duration: 0.65,
    bounce: 0.18,
    parallax: 0,
    blurToFocus: true,
    focusOnHover: false,
    lightbox: true,
    draggable: true,
    revealOnScroll: true,
  },
  burst: {
    columns: "auto",
    animateFrom: "random",
    hoverEffect: "zoom",
    captions: "always",
    columnWidth: 240,
    gap: 12,
    radius: 14,
    stagger: 0.04,
    duration: 0.75,
    bounce: 0.42,
    parallax: 0,
    blurToFocus: true,
    focusOnHover: false,
    lightbox: true,
    draggable: true,
    revealOnScroll: true,
  },
  mosaic: {
    columns: 4,
    animateFrom: "top",
    hoverEffect: "zoom",
    captions: "always",
    columnWidth: 220,
    gap: 8,
    radius: 8,
    stagger: 0.03,
    duration: 0.55,
    bounce: 0.12,
    parallax: 0,
    blurToFocus: false,
    focusOnHover: false,
    lightbox: true,
    draggable: true,
    revealOnScroll: true,
  },
  parallax: {
    columns: 3,
    animateFrom: "bottom",
    hoverEffect: "lift",
    captions: "hover",
    columnWidth: 280,
    gap: 20,
    radius: 16,
    stagger: 0.06,
    duration: 0.7,
    bounce: 0.15,
    parallax: 0.45,
    blurToFocus: true,
    focusOnHover: false,
    lightbox: true,
    draggable: true,
    revealOnScroll: true,
  },
};

export const DEFAULT_DESIGN_GALLERY_ITEMS: DesignGalleryItem[] = [
  {
    id: "dg-1",
    img: "/design-work/dg-1.jpg",
    width: 600,
    height: 400,
    title: "JewelFlows ERP Suite",
    description: "Multi-branch bullion pricing, RFID tagging, and GST invoicing dashboard.",
    url: "/products/jewelflows",
  },
  {
    id: "dg-2",
    img: "/design-work/dg-2.jpg",
    width: 450,
    height: 563,
    title: "Compliance RAG Workbench",
    description: "Permission-scoped retrieval pipeline highlighting verified primary filings.",
    url: "/work/regulatory-and-technical-knowledge-search",
  },
  {
    id: "dg-3",
    img: "/design-work/dg-3.jpg",
    width: 540,
    height: 480,
    title: "RestroOne Kitchen Display",
    description: "Live POS order routing and prep-station sync console.",
    url: "/products/restroone",
  },
  {
    id: "dg-4",
    img: "/design-work/dg-4.jpg",
    width: 600,
    height: 400,
    title: "SancharOne Dispatch Portal",
    description: "Fleet seating engine, live manifest tracking, and dynamic pricing.",
    url: "/products/sancharone",
  },
  {
    id: "dg-5",
    img: "/design-work/dg-5.jpg",
    width: 450,
    height: 563,
    title: "Institutional Portfolio Portal",
    description: "Typed Next.js and GraphQL ledger reporting built for clarity.",
    url: "/work/institutional-portfolio-reporting-portal",
  },
  {
    id: "dg-6",
    img: "/design-work/dg-6.jpg",
    width: 480,
    height: 540,
    title: "Field Operations Dispatch App",
    description: "Offline-first inspection sync and conflict resolution for field crews.",
    url: "/work/field-operations-dispatch-app",
  },
  {
    id: "dg-7",
    img: "/design-work/dg-7.jpg",
    width: 600,
    height: 400,
    title: "Multi-Region Kafka Cutover",
    description: "Zero-downtime settlement replication and observability telemetry.",
    url: "/services/cloud-infrastructure-data",
  },
  {
    id: "dg-8",
    img: "/design-work/dg-8.jpg",
    width: 540,
    height: 460,
    title: "Clinical Intake Triage System",
    description: "Structured diagnostic scoring with strict role-based audit trails.",
    url: "/services/ai-systems-automation",
  },
];

const LEGACY_DESIGN_GALLERY_PATHS = new Set<string>([
  "/projects/jewelflows-showcase.png",
  "/projects/regulatory-search.jpg",
  "/projects/restroone-kds.png",
  "/projects/sancharone-dashboard.png",
  "/projects/portfolio-portal.jpg",
  "/projects/field-dispatch.jpg",
  "/projects/cloud-pipeline.jpg",
  "/projects/clinical-triage.jpg",
  "/products/demo-2026-12-02/jewelflows-saved-draft.jpg",
  "/projects/retail-checkout.jpg",
  "/products/demo-2026-12-02/sancharone-booked.jpg",
  "/products/demo-2026-12-02/restroone-ready.jpg",
]);

export const DEFAULT_DESIGN_GALLERY: DesignGalleryConfig = {
  enabled: true,
  headline: "Explore Some of Our Latest Design Work",
  gradientHighlight: "Latest Design Work",
  subtitle:
    "Interactive interfaces, SaaS command centers, and production workflows shipped across our client and internal platforms.",
  preset: "gallery",
  ...MASONRY_PRESETS.gallery,
  items: DEFAULT_DESIGN_GALLERY_ITEMS,
};

/** Clamps and normalizes persisted Masonry Design Showcase settings safely. */
export function sanitizeDesignGallery(raw?: Partial<DesignGalleryConfig> | null): DesignGalleryConfig {
  const preset: MasonryPreset =
    raw?.preset === "gallery" ||
    raw?.preset === "spotlight" ||
    raw?.preset === "tilt" ||
    raw?.preset === "burst" ||
    raw?.preset === "mosaic" ||
    raw?.preset === "parallax"
      ? raw.preset
      : DEFAULT_DESIGN_GALLERY.preset;

  const rawCols = raw?.columns;
  const columns: MasonryColumnsMode =
    rawCols === 2 || rawCols === 3 || rawCols === 4 || rawCols === 5 || rawCols === 6
      ? rawCols
      : rawCols === "auto"
      ? "auto"
      : DEFAULT_DESIGN_GALLERY.columns;

  const animateFrom: MasonryAnimateFrom =
    raw?.animateFrom === "bottom" ||
    raw?.animateFrom === "top" ||
    raw?.animateFrom === "left" ||
    raw?.animateFrom === "right" ||
    raw?.animateFrom === "center" ||
    raw?.animateFrom === "random" ||
    raw?.animateFrom === "none"
      ? raw.animateFrom
      : DEFAULT_DESIGN_GALLERY.animateFrom;

  const hoverEffect: MasonryHoverEffect =
    raw?.hoverEffect === "zoom" ||
    raw?.hoverEffect === "lift" ||
    raw?.hoverEffect === "tilt" ||
    raw?.hoverEffect === "none"
      ? raw.hoverEffect
      : DEFAULT_DESIGN_GALLERY.hoverEffect;

  const captions: MasonryCaptionsMode =
    raw?.captions === "hover" || raw?.captions === "always" || raw?.captions === "none"
      ? raw.captions
      : DEFAULT_DESIGN_GALLERY.captions;

  const itemsSource = Array.isArray(raw?.items) ? raw.items : DEFAULT_DESIGN_GALLERY.items;
  const isUntouchedLegacySet =
    itemsSource.length > 0 &&
    itemsSource.every((item) => typeof item?.img === "string" && LEGACY_DESIGN_GALLERY_PATHS.has(item.img));
  const normalizedSource = isUntouchedLegacySet ? DEFAULT_DESIGN_GALLERY_ITEMS : itemsSource;
  const sanitizedItems: DesignGalleryItem[] = normalizedSource
    .slice(0, 24)
    .map((item, idx) => {
      const fallback = DEFAULT_DESIGN_GALLERY_ITEMS[idx % DEFAULT_DESIGN_GALLERY_ITEMS.length];
      const byId = DEFAULT_DESIGN_GALLERY_ITEMS.find((d) => d.id === item?.id);
      const isLegacyItem =
        typeof item?.img === "string" && LEGACY_DESIGN_GALLERY_PATHS.has(item.img) && byId;
      return {
        id: typeof item?.id === "string" && item.id.trim() ? item.id.trim() : `dg-${idx + 1}`,
        img: isLegacyItem ? byId.img : sanitizeSafeUrl(item?.img, fallback.img),
        width: isLegacyItem ? byId.width : Math.round(clampFinite(item?.width, 180, 1600, fallback.width)),
        height: isLegacyItem ? byId.height : Math.round(clampFinite(item?.height, 180, 1600, fallback.height)),
        title: typeof item?.title === "string" ? item.title : fallback.title,
        description: typeof item?.description === "string" ? item.description : fallback.description,
        url: item?.url ? sanitizeSafeUrl(item.url, "/work") : undefined,
      };
    });

  return {
    enabled: typeof raw?.enabled === "boolean" ? raw.enabled : DEFAULT_DESIGN_GALLERY.enabled,
    headline:
      typeof raw?.headline === "string" && raw.headline.trim()
        ? raw.headline
        : DEFAULT_DESIGN_GALLERY.headline,
    gradientHighlight:
      typeof raw?.gradientHighlight === "string"
        ? raw.gradientHighlight
        : DEFAULT_DESIGN_GALLERY.gradientHighlight,
    subtitle: typeof raw?.subtitle === "string" ? raw.subtitle : DEFAULT_DESIGN_GALLERY.subtitle,
    preset,
    columns,
    animateFrom,
    hoverEffect,
    captions,
    columnWidth: Math.round(clampFinite(raw?.columnWidth, 120, 400, DEFAULT_DESIGN_GALLERY.columnWidth)),
    gap: Math.round(clampFinite(raw?.gap, 0, 32, DEFAULT_DESIGN_GALLERY.gap)),
    radius: Math.round(clampFinite(raw?.radius, 0, 32, DEFAULT_DESIGN_GALLERY.radius)),
    stagger: clampFinite(raw?.stagger, 0, 0.2, DEFAULT_DESIGN_GALLERY.stagger),
    duration: clampFinite(raw?.duration, 0.2, 1.5, DEFAULT_DESIGN_GALLERY.duration),
    bounce: clampFinite(raw?.bounce, 0, 0.9, DEFAULT_DESIGN_GALLERY.bounce),
    parallax: clampFinite(raw?.parallax, 0, 1, DEFAULT_DESIGN_GALLERY.parallax),
    blurToFocus:
      typeof raw?.blurToFocus === "boolean" ? raw.blurToFocus : DEFAULT_DESIGN_GALLERY.blurToFocus,
    focusOnHover:
      typeof raw?.focusOnHover === "boolean" ? raw.focusOnHover : DEFAULT_DESIGN_GALLERY.focusOnHover,
    lightbox: typeof raw?.lightbox === "boolean" ? raw.lightbox : DEFAULT_DESIGN_GALLERY.lightbox,
    draggable:
      typeof raw?.draggable === "boolean" ? raw.draggable : DEFAULT_DESIGN_GALLERY.draggable,
    revealOnScroll:
      typeof raw?.revealOnScroll === "boolean"
        ? raw.revealOnScroll
        : DEFAULT_DESIGN_GALLERY.revealOnScroll,
    items: sanitizedItems,
  };
}

export interface HeroContent {
  enabled?: boolean;
  eyebrow: string;
  headlinePrefix: string;
  rotatingPhrases: string[];
  subtitle: string;
  primaryCtaText: string;
  primaryCtaLink: string;
  secondaryCtaText: string;
  secondaryCtaLink: string;
  mediaType?: HeroMediaType;
  mediaUrl?: string;
  mediaAlt?: string;
  mediaFit?: HeroMediaFit;
  mediaPosition?: HeroMediaPosition;
  mediaBgColor?: string;
  mediaOverlayColor?: string;
  mediaOverlay?: number;
  mediaBlur?: number;
  mediaZoom?: number;
  mediaVideoAutoplay?: boolean;
  mediaVideoMuted?: boolean;
  mediaVideoLoop?: boolean;
  heroTextTone?: HeroTextTone;
  heroHeight?: HeroHeightPreset;
  heroTextAlign?: HeroTextAlign;
  heroTextVertical?: HeroTextVertical;
  headlineColor?: string;
  subtitleColor?: string;
  primaryBtnBg?: string;
  primaryBtnText?: string;
  secondaryBtnBg?: string;
  secondaryBtnText?: string;
  secondaryBtnBorder?: string;
}

export interface ServiceContent {
  id: string;
  title: string;
  description: string;
  icon: string;
  capabilities: string[];
  enabled: boolean;
}

export interface ProcessStepContent {
  id: string;
  step: string;
  title: string;
  description: string;
}

export interface FAQContent {
  id: string;
  q: string;
  a: string;
}

export interface StrategicPillarContent {
  id: string;
  title: string;
  description: string;
  icon: string;
  bullet: string;
}

export interface ServiceMetricContent {
  id: string;
  value: string;
  label: string;
}

export interface ServicesPageContent {
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  slaMetric: string;
  slaLabel: string;
  metrics: ServiceMetricContent[];
  strategicPillars: StrategicPillarContent[];
  faqs: FAQContent[];
  processSteps: ProcessStepContent[];
}

export interface ProjectContent {
  id: string;
  title: string;
  category: "ai" | "web" | "cloud" | "mobile";
  metrics: string;
  description: string;
  tags: string[];
  image: string;
  featuredOnHome: boolean;
}

export interface WorkPageContent {
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
}

export interface AboutValueContent {
  id: string;
  title: string;
  description: string;
}

export interface TeamMemberContent {
  id: string;
  name: string;
  role: string;
  bio: string;
  specialties: string[];
  linkedIn?: string;
  github?: string;
}

export interface VisionMissionContent {
  visionTitle: string;
  visionText: string;
  visionBullets: string[];
  missionTitle: string;
  missionText: string;
  missionBullets: string[];
}

export interface AboutPageContent {
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  foundingConvictionTitle: string;
  foundingConvictionText: string;
  narrativeParagraphs: string[];
  visionMission: VisionMissionContent;
  values: AboutValueContent[];
  teamMembers?: TeamMemberContent[];
}

export interface ContactTimelineContent {
  id: string;
  phase: string;
  timeframe: string;
  title: string;
  description: string;
  icon: string;
}

export interface ContactPageContent {
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  officeAddress: string;
  phone: string;
  email: string;
  businessHours: string;
  responseTime: string;
  timeline: ContactTimelineContent[];
  faqs: FAQContent[];
}

export interface TestimonialContent {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
  avatar?: string;
  rating?: number;
  metricOneValue?: string;
  metricOneLabel?: string;
  metricTwoValue?: string;
  metricTwoLabel?: string;
}

export interface TechStackContent {
  marqueeSpeed: number;
  reverseSpeed: number;
}

export interface NavLinkContent {
  id: string;
  label: string;
  href: string;
}

export interface SiteMetaContent {
  name: string;
  tagline: string;
  description: string;
  email: string;
  phone: string;
  address: string;
  copyright: string;
  announcementEnabled: boolean;
  announcementText: string;
  announcementLink: string;
  socialLinkedIn: string;
  socialTwitter: string;
  socialGitHub: string;
  navLinks: NavLinkContent[];
  footerCapabilityLinks: NavLinkContent[];
}

export interface InboundMessage {
  id: string;
  name: string;
  email: string;
  company?: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface CTABannerContent {
  enabled?: boolean;
  highlights?: string[];
  badge: string;
  title: string;
  subtitle: string;
  buttonText: string;
  buttonHref: string;
  secondaryCtaText: string;
  secondaryCtaHref: string;
}

export interface SiteSnapshot {
  id: string;
  name: string;
  timestamp: string;
  author: string;
  content: FullSiteContent;
}

export type NavbarDockPosition = "bottom-center" | "bottom-left" | "bottom-right";

export interface NavbarConfig {
  showTopBar: boolean;
  topBarBg: string;
  topBarBorder: string;
  topBarShowBorder: boolean;
  topBarLogoVariant: "light" | "dark";
  topBarPaddingY: number;
  topBarBlur: boolean;
  showTopCta: boolean;
  topCtaText: string;
  topCtaHref: string;
  topCtaBg: string;
  topCtaTextColor: string;
  announcementBg: string;
  announcementTextColor: string;
  showBottomDock: boolean;
  dockPosition: NavbarDockPosition;
  dockLabel: string;
  dockBg: string;
  dockTextColor: string;
  dockLogoVariant: "light" | "dark";
  dockMenuText: string;
  dockCloseText: string;
  dockMaxWidth: number;
  menuBg: string;
  menuTextColor: string;
  menuMutedColor: string;
  menuAccentColor: string;
  menuHeading: string;
  menuShowProjectCount: boolean;
  menuShowCta: boolean;
  menuCtaText: string;
  menuCtaHref: string;
  menuCtaBg: string;
  menuCtaTextColor: string;
  menuShowConnect: boolean;
  menuShowEmail: boolean;
  menuShowStudio: boolean;
}

export const DEFAULT_NAVBAR: NavbarConfig = {
  showTopBar: true,
  topBarBg: "#ffffff",
  topBarBorder: "#e2e8f0",
  topBarShowBorder: true,
  topBarLogoVariant: "light",
  topBarPaddingY: 12,
  topBarBlur: false,
  showTopCta: true,
  topCtaText: "Book a call",
  topCtaHref: "/contact",
  topCtaBg: "#020617",
  topCtaTextColor: "#ffffff",
  announcementBg: "#020617",
  announcementTextColor: "#ffffff",
  showBottomDock: true,
  dockPosition: "bottom-center",
  dockLabel: "Factual",
  dockBg: "#09090b",
  dockTextColor: "#ffffff",
  dockLogoVariant: "dark",
  dockMenuText: "Menu",
  dockCloseText: "Close",
  dockMaxWidth: 356,
  menuBg: "#ffffff",
  menuTextColor: "#0f172a",
  menuMutedColor: "#64748b",
  menuAccentColor: "#1d4ed8",
  menuHeading: "Menu",
  menuShowProjectCount: true,
  menuShowCta: true,
  menuCtaText: "Book a call",
  menuCtaHref: "/contact",
  menuCtaBg: "#020617",
  menuCtaTextColor: "#ffffff",
  menuShowConnect: true,
  menuShowEmail: true,
  menuShowStudio: true,
};

/** Sanitizes persisted navbar configuration with safe bounds, URLs, and hex colors. */
export function sanitizeNavbar(raw: Partial<NavbarConfig> | undefined | null): NavbarConfig {
  const s = (val: unknown, fallback: string, max = 40) =>
    typeof val === "string" ? val.trim().slice(0, max) : fallback;
  const b = (val: unknown, fallback: boolean) => (typeof val === "boolean" ? val : fallback);
  const pos: NavbarDockPosition =
    raw?.dockPosition === "bottom-left" || raw?.dockPosition === "bottom-right"
      ? raw.dockPosition
      : "bottom-center";
  return {
    showTopBar: b(raw?.showTopBar, DEFAULT_NAVBAR.showTopBar),
    topBarBg: sanitizeHexColor(raw?.topBarBg, DEFAULT_NAVBAR.topBarBg),
    topBarBorder: sanitizeHexColor(raw?.topBarBorder, DEFAULT_NAVBAR.topBarBorder),
    topBarShowBorder: b(raw?.topBarShowBorder, DEFAULT_NAVBAR.topBarShowBorder),
    topBarLogoVariant: raw?.topBarLogoVariant === "dark" ? "dark" : "light",
    topBarPaddingY: clampFinite(raw?.topBarPaddingY, 8, 24, DEFAULT_NAVBAR.topBarPaddingY),
    topBarBlur: b(raw?.topBarBlur, DEFAULT_NAVBAR.topBarBlur),
    showTopCta: b(raw?.showTopCta, DEFAULT_NAVBAR.showTopCta),
    topCtaText: s(raw?.topCtaText, DEFAULT_NAVBAR.topCtaText, 32),
    topCtaHref: sanitizeSafeUrl(raw?.topCtaHref, DEFAULT_NAVBAR.topCtaHref),
    topCtaBg: sanitizeHexColor(raw?.topCtaBg, DEFAULT_NAVBAR.topCtaBg),
    topCtaTextColor: sanitizeHexColor(raw?.topCtaTextColor, DEFAULT_NAVBAR.topCtaTextColor),
    announcementBg: sanitizeHexColor(raw?.announcementBg, DEFAULT_NAVBAR.announcementBg),
    announcementTextColor: sanitizeHexColor(
      raw?.announcementTextColor,
      DEFAULT_NAVBAR.announcementTextColor
    ),
    showBottomDock: b(raw?.showBottomDock, DEFAULT_NAVBAR.showBottomDock),
    dockPosition: pos,
    dockLabel: s(raw?.dockLabel, DEFAULT_NAVBAR.dockLabel, 24),
    dockBg: sanitizeHexColor(raw?.dockBg, DEFAULT_NAVBAR.dockBg),
    dockTextColor: sanitizeHexColor(raw?.dockTextColor, DEFAULT_NAVBAR.dockTextColor),
    dockLogoVariant: raw?.dockLogoVariant === "light" ? "light" : "dark",
    dockMenuText: s(raw?.dockMenuText, DEFAULT_NAVBAR.dockMenuText, 16) || "Menu",
    dockCloseText: s(raw?.dockCloseText, DEFAULT_NAVBAR.dockCloseText, 16) || "Close",
    dockMaxWidth: clampFinite(raw?.dockMaxWidth, 260, 440, DEFAULT_NAVBAR.dockMaxWidth),
    menuBg: sanitizeHexColor(raw?.menuBg, DEFAULT_NAVBAR.menuBg),
    menuTextColor: sanitizeHexColor(raw?.menuTextColor, DEFAULT_NAVBAR.menuTextColor),
    menuMutedColor: sanitizeHexColor(raw?.menuMutedColor, DEFAULT_NAVBAR.menuMutedColor),
    menuAccentColor: sanitizeHexColor(raw?.menuAccentColor, DEFAULT_NAVBAR.menuAccentColor),
    menuHeading: s(raw?.menuHeading, DEFAULT_NAVBAR.menuHeading, 24),
    menuShowProjectCount: b(raw?.menuShowProjectCount, DEFAULT_NAVBAR.menuShowProjectCount),
    menuShowCta: b(raw?.menuShowCta, DEFAULT_NAVBAR.menuShowCta),
    menuCtaText: s(raw?.menuCtaText, DEFAULT_NAVBAR.menuCtaText, 32),
    menuCtaHref: sanitizeSafeUrl(raw?.menuCtaHref, DEFAULT_NAVBAR.menuCtaHref),
    menuCtaBg: sanitizeHexColor(raw?.menuCtaBg, DEFAULT_NAVBAR.menuCtaBg),
    menuCtaTextColor: sanitizeHexColor(raw?.menuCtaTextColor, DEFAULT_NAVBAR.menuCtaTextColor),
    menuShowConnect: b(raw?.menuShowConnect, DEFAULT_NAVBAR.menuShowConnect),
    menuShowEmail: b(raw?.menuShowEmail, DEFAULT_NAVBAR.menuShowEmail),
    menuShowStudio: b(raw?.menuShowStudio, DEFAULT_NAVBAR.menuShowStudio),
  };
}

export interface ClientsMarqueeConfig {
  enabled: boolean;
  speed: number;
  speedOnHover: number;
  gap: number;
}

export const DEFAULT_CLIENTS_SECTION: ClientsMarqueeConfig = {
  enabled: true,
  speed: 36,
  speedOnHover: 14,
  gap: 44,
};

export function sanitizeClientsSection(
  raw?: Partial<ClientsMarqueeConfig> | null
): ClientsMarqueeConfig {
  return {
    enabled: typeof raw?.enabled === "boolean" ? raw.enabled : DEFAULT_CLIENTS_SECTION.enabled,
    speed: clampFinite(raw?.speed, 10, 120, DEFAULT_CLIENTS_SECTION.speed),
    speedOnHover: clampFinite(raw?.speedOnHover, 0, 80, DEFAULT_CLIENTS_SECTION.speedOnHover),
    gap: clampFinite(raw?.gap, 16, 96, DEFAULT_CLIENTS_SECTION.gap),
  };
}

export interface FooterConfig {
  enabled: boolean;
  showSocials: boolean;
  showNavColumn: boolean;
  showCapabilitiesColumn: boolean;
  showProductsColumn: boolean;
  showOfficeColumn: boolean;
  showLegalLinks: boolean;
  navHeading: string;
  capabilitiesHeading: string;
  productsHeading: string;
  officeHeading: string;
  privacyLabel: string;
  termsLabel: string;
  consentLabel: string;
  contactLabel: string;
  ctaEyebrow: string;
  ctaHeadline: string;
  ctaLinkLabel: string;
  ctaHref: string;
  wordmark: string;
}

export const DEFAULT_FOOTER: FooterConfig = {
  enabled: true,
  showSocials: true,
  showNavColumn: true,
  showCapabilitiesColumn: true,
  showProductsColumn: true,
  showOfficeColumn: true,
  showLegalLinks: true,
  navHeading: "Company",
  capabilitiesHeading: "Capabilities",
  productsHeading: "Products",
  officeHeading: "Office",
  privacyLabel: "Privacy Notice",
  termsLabel: "Terms of Service",
  consentLabel: "Consent Settings",
  contactLabel: "Contact",
  ctaEyebrow: "Start a conversation",
  ctaHeadline: "Let's build something solid.",
  ctaLinkLabel: "Book a call",
  ctaHref: "/contact",
  wordmark: "Factual",
};

export function sanitizeFooter(raw?: Partial<FooterConfig> | null): FooterConfig {
  const b = (v: unknown, f: boolean) => (typeof v === "boolean" ? v : f);
  const t = (v: unknown, f: string, max = 48) =>
    typeof v === "string" && v.trim() ? v.trim().slice(0, max) : f;
  return {
    enabled: b(raw?.enabled, DEFAULT_FOOTER.enabled),
    showSocials: b(raw?.showSocials, DEFAULT_FOOTER.showSocials),
    showNavColumn: b(raw?.showNavColumn, DEFAULT_FOOTER.showNavColumn),
    showCapabilitiesColumn: b(raw?.showCapabilitiesColumn, DEFAULT_FOOTER.showCapabilitiesColumn),
    showProductsColumn: b(raw?.showProductsColumn, DEFAULT_FOOTER.showProductsColumn),
    showOfficeColumn: b(raw?.showOfficeColumn, DEFAULT_FOOTER.showOfficeColumn),
    showLegalLinks: b(raw?.showLegalLinks, DEFAULT_FOOTER.showLegalLinks),
    navHeading: t(raw?.navHeading, DEFAULT_FOOTER.navHeading),
    capabilitiesHeading: t(raw?.capabilitiesHeading, DEFAULT_FOOTER.capabilitiesHeading),
    productsHeading: t(raw?.productsHeading, DEFAULT_FOOTER.productsHeading),
    officeHeading: t(raw?.officeHeading, DEFAULT_FOOTER.officeHeading),
    privacyLabel: t(raw?.privacyLabel, DEFAULT_FOOTER.privacyLabel),
    termsLabel: t(raw?.termsLabel, DEFAULT_FOOTER.termsLabel),
    consentLabel: t(raw?.consentLabel, DEFAULT_FOOTER.consentLabel),
    contactLabel: t(raw?.contactLabel, DEFAULT_FOOTER.contactLabel),
    ctaEyebrow: t(raw?.ctaEyebrow, DEFAULT_FOOTER.ctaEyebrow, 60),
    ctaHeadline: t(raw?.ctaHeadline, DEFAULT_FOOTER.ctaHeadline, 120),
    ctaLinkLabel: t(raw?.ctaLinkLabel, DEFAULT_FOOTER.ctaLinkLabel, 48),
    ctaHref: sanitizeSafeUrl(raw?.ctaHref, DEFAULT_FOOTER.ctaHref),
    wordmark: t(raw?.wordmark, DEFAULT_FOOTER.wordmark, 24),
  };
}

export interface BackToTopConfig {
  enabled: boolean;
  threshold: number;
  bgColor: string;
  iconColor: string;
}

export const DEFAULT_BACK_TO_TOP: BackToTopConfig = {
  enabled: true,
  threshold: 400,
  bgColor: "#020617",
  iconColor: "#ffffff",
};

export function sanitizeBackToTop(raw?: Partial<BackToTopConfig> | null): BackToTopConfig {
  return {
    enabled: typeof raw?.enabled === "boolean" ? raw.enabled : DEFAULT_BACK_TO_TOP.enabled,
    threshold: Math.round(clampFinite(raw?.threshold, 100, 1200, DEFAULT_BACK_TO_TOP.threshold)),
    bgColor: sanitizeHexColor(raw?.bgColor, DEFAULT_BACK_TO_TOP.bgColor),
    iconColor: sanitizeHexColor(raw?.iconColor, DEFAULT_BACK_TO_TOP.iconColor),
  };
}

export interface ServicesShowcaseConfig {
  enabled: boolean;
  eyebrow: string;
  headline: string;
  highlight: string;
  subtitle: string;
  ctaLabel: string;
  aspect: number;
  curvature: number;
  autoPlay: boolean;
  showControls: boolean;
  showDots: boolean;
  draggable: boolean;
}

export const DEFAULT_SERVICES_SHOWCASE: ServicesShowcaseConfig = {
  enabled: true,
  eyebrow: "Shipped Systems",
  headline: "Production Architecture in the Wild",
  highlight: "in the Wild",
  subtitle:
    "Live platforms, compliant AI workflows, and multi-cloud streaming systems authored directly inside client repositories.",
  ctaLabel: "Read case study",
  aspect: 1.48,
  curvature: 0.62,
  autoPlay: false,
  showControls: true,
  showDots: true,
  draggable: true,
};

export function sanitizeServicesShowcase(
  raw?: Partial<ServicesShowcaseConfig> | null
): ServicesShowcaseConfig {
  const b = (v: unknown, f: boolean) => (typeof v === "boolean" ? v : f);
  const t = (v: unknown, f: string, max = 180) =>
    typeof v === "string" && v.trim() ? v.trim().slice(0, max) : f;
  return {
    enabled: b(raw?.enabled, DEFAULT_SERVICES_SHOWCASE.enabled),
    eyebrow: t(raw?.eyebrow, DEFAULT_SERVICES_SHOWCASE.eyebrow, 48),
    headline: t(raw?.headline, DEFAULT_SERVICES_SHOWCASE.headline, 120),
    highlight: typeof raw?.highlight === "string" ? raw.highlight.trim().slice(0, 60) : DEFAULT_SERVICES_SHOWCASE.highlight,
    subtitle: t(raw?.subtitle, DEFAULT_SERVICES_SHOWCASE.subtitle, 280),
    ctaLabel: t(raw?.ctaLabel, DEFAULT_SERVICES_SHOWCASE.ctaLabel, 48),
    aspect: Math.round(clampFinite(raw?.aspect, 1.1, 2.0, DEFAULT_SERVICES_SHOWCASE.aspect) * 100) / 100,
    curvature: Math.round(clampFinite(raw?.curvature, 0, 1, DEFAULT_SERVICES_SHOWCASE.curvature) * 100) / 100,
    autoPlay: b(raw?.autoPlay, DEFAULT_SERVICES_SHOWCASE.autoPlay),
    showControls: b(raw?.showControls, DEFAULT_SERVICES_SHOWCASE.showControls),
    showDots: b(raw?.showDots, DEFAULT_SERVICES_SHOWCASE.showDots),
    draggable: b(raw?.draggable, DEFAULT_SERVICES_SHOWCASE.draggable),
  };
}

function toCatalogSlug(raw: unknown, fallback: string): string {
  const base =
    typeof raw === "string"
      ? raw
          .toLowerCase()
          .normalize("NFKD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
          .slice(0, 80)
      : "";
  return base || fallback;
}

function uniqueCatalogSlug(raw: unknown, fallback: string, seen: Set<string>): string {
  const base = toCatalogSlug(raw, fallback);
  let candidate = base;
  let n = 2;
  while (seen.has(candidate)) {
    candidate = `${base}-${n}`;
    n += 1;
  }
  seen.add(candidate);
  return candidate;
}

function cleanStringList(raw: unknown, maxItems = 20, maxLen = 280): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function cleanFaqList(raw: unknown, maxItems = 20): Array<{ q: string; a: string }> {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
    .map((item) => ({
      q: typeof item.q === "string" ? item.q.trim().slice(0, 240) : "",
      a: typeof item.a === "string" ? item.a.trim().slice(0, 1200) : "",
    }))
    .filter((item) => item.q.length > 0 && item.a.length > 0)
    .slice(0, maxItems);
}

function cleanTitleDetailList(
  raw: unknown,
  detailKey: "detail" | "description",
  maxItems = 16
): Array<{ title: string; detail: string; description: string }> {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
    .map((item) => {
      const title = typeof item.title === "string" ? item.title.trim().slice(0, 160) : "";
      const body =
        typeof item[detailKey] === "string" ? String(item[detailKey]).trim().slice(0, 700) : "";
      return { title, detail: body, description: body };
    })
    .filter((item) => item.title.length > 0)
    .slice(0, maxItems);
}

export function sanitizeProducts(raw: unknown): EditableProduct[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const seen = new Set<string>();
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
    .slice(0, 24)
    .map((item, idx) => {
      const name = str(item.name, 80) || `Product ${idx + 1}`;
      const slug = uniqueCatalogSlug(item.slug || name, `product-${idx + 1}`, seen);
      const rawWebsite = str(item.website, 240);
      const website = rawWebsite
        ? sanitizeSafeUrl(rawWebsite, "", { allowRelative: false }) || undefined
        : undefined;
      const rawEvidence =
        item.demoEvidence && typeof item.demoEvidence === "object"
          ? (item.demoEvidence as Record<string, unknown>)
          : null;
      const rawEvidenceImg =
        rawEvidence?.image && typeof rawEvidence.image === "object"
          ? (rawEvidence.image as Record<string, unknown>)
          : null;
      const evidenceImgSrc = rawEvidenceImg ? sanitizeSafeUrl(str(rawEvidenceImg.src, 320), "") : "";
      const demoEvidence =
        rawEvidence && evidenceImgSrc
          ? {
              observedOn: str(rawEvidence.observedOn, 32),
              title: str(rawEvidence.title, 180),
              summary: str(rawEvidence.summary, 600),
              image: {
                src: evidenceImgSrc,
                alt: str(rawEvidenceImg?.alt, 260),
                width: clampFinite(rawEvidenceImg?.width, 100, 4000, 1200),
                height: clampFinite(rawEvidenceImg?.height, 100, 4000, 600),
                caption: str(rawEvidenceImg?.caption, 420),
              },
              steps: cleanTitleDetailList(rawEvidence.steps, "detail", 12).map(({ title, detail }) => ({
                title,
                detail,
              })),
              verificationLimit: str(rawEvidence.verificationLimit, 600),
            }
          : undefined;

      return {
        slug,
        name,
        category: str(item.category, 80) || "Business software",
        title: str(item.title, 120) || name,
        description: str(item.description, 500),
        audience: str(item.audience, 360),
        image: sanitizeSafeUrl(str(item.image, 320), "/projects/sancharone-dashboard.png"),
        imageAlt: str(item.imageAlt, 240) || name,
        imageCaption: str(item.imageCaption, 320),
        workflows: cleanTitleDetailList(item.workflows, "description", 16).map(
          ({ title, description }) => ({ title, description })
        ),
        demoChecklist: cleanStringList(item.demoChecklist, 16, 260),
        faqs: cleanFaqList(item.faqs, 16),
        ...(website ? { website } : {}),
        ...(demoEvidence ? { demoEvidence } : {}),
        enabled: item.enabled !== false,
      };
    });
}

export function sanitizeServicePillars(raw: unknown): EditableServicePillar[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const seen = new Set<string>();
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
    .slice(0, 24)
    .map((item, idx) => {
      const title = str(item.title, 100) || `Service ${idx + 1}`;
      const slug = uniqueCatalogSlug(item.slug || title, `service-${idx + 1}`, seen);
      const deliverySteps = cleanTitleDetailList(item.deliverySteps, "detail", 12).map(
        ({ title: stepTitle, detail }) => ({ title: stepTitle, detail })
      );
      return {
        slug,
        title,
        shortName: str(item.shortName, 60) || title,
        seoTitle: str(item.seoTitle, 120) || title,
        seoDescription: str(item.seoDescription, 280),
        keywords: cleanStringList(item.keywords, 16, 80),
        heroSummary: str(item.heroSummary, 700),
        outcomes: cleanStringList(item.outcomes, 12, 240),
        architectureHighlights: cleanTitleDetailList(item.architectureHighlights, "detail", 12).map(
          ({ title: hTitle, detail }) => ({ title: hTitle, detail })
        ),
        deliverables: cleanStringList(item.deliverables, 16, 200),
        complianceStandards: cleanStringList(item.complianceStandards, 12, 80),
        relatedCaseStudySlugs: cleanStringList(item.relatedCaseStudySlugs, 12, 120),
        relatedArticleSlugs: cleanStringList(item.relatedArticleSlugs, 12, 120),
        faqs: cleanFaqList(item.faqs, 16),
        ...(deliverySteps.length > 0 ? { deliverySteps } : {}),
        enabled: item.enabled !== false,
      };
    });
}

export interface FullSiteContent {
  hero: HeroContent;
  services: ServiceContent[];
  servicesPage: ServicesPageContent[];
  servicesShowcase?: ServicesShowcaseConfig;
  servicePillars?: EditableServicePillar[];
  products?: EditableProduct[];
  projects: ProjectContent[];
  depthCarousel?: DepthCarouselConfig;
  scrollStack?: ScrollStackConfig;
  driftWall?: DriftWallConfig;
  navbar?: NavbarConfig;
  clientsSection?: ClientsMarqueeConfig;
  footer?: FooterConfig;
  backToTop?: BackToTopConfig;
  manifesto?: ManifestoSectionConfig;
  approach?: ApproachSectionConfig;
  workflowStage?: WorkflowStageConfig;
  testimonialsSection?: TestimonialsSectionConfig;
  engagementBenefits?: EngagementBenefitsConfig;
  latestInsights?: LatestInsightsConfig;
  faqIntro?: FaqIntroConfig;
  workSection?: WorkSectionConfig;
  designGallery?: DesignGalleryConfig;
  workPage: WorkPageContent;
  aboutPage: AboutPageContent;
  contactPage: ContactPageContent;
  testimonials: TestimonialContent[];
  techStack: TechStackContent;
  clients: string[];
  ctaBanner?: CTABannerContent;
  legal: LegalComplianceContent;
  meta: SiteMetaContent;
  messages: InboundMessage[];
}

const TESTIMONIAL_DEFAULT_METRICS: Array<{
  rating: number;
  metricOneValue: string;
  metricOneLabel: string;
  metricTwoValue: string;
  metricTwoLabel: string;
}> = [
  {
    rating: 5,
    metricOneValue: "Weekly",
    metricOneLabel: "Staging releases verified",
    metricTwoValue: "Zero",
    metricTwoLabel: "Account-manager handoffs",
  },
  {
    rating: 5,
    metricOneValue: "2 Regions",
    metricOneLabel: "Zero-downtime Kafka cutover",
    metricTwoValue: "100%",
    metricTwoLabel: "Settlement SLA preserved",
  },
  {
    rating: 5,
    metricOneValue: "100%",
    metricOneLabel: "Code authored in client repo",
    metricTwoValue: "4 hrs",
    metricTwoLabel: "Senior engineer response",
  },
];

export const DEFAULT_SITE_CONTENT: FullSiteContent = {
  hero: {
    eyebrow: "",
    headlinePrefix: "We solve",
    rotatingPhrases: [
      "legacy bottlenecks",
      "broken workflows",
      "disconnected data",
      "costly downtime",
    ],
    subtitle:
      "When templates and quick prototypes hit production walls, our senior engineers solve the hard technical bottlenecks slowing your business down.",
    primaryCtaText: "Book a call",
    primaryCtaLink: "/contact",
    secondaryCtaText: "See case studies",
    secondaryCtaLink: "/work",
    ...DEFAULT_HERO_BG,
  },
  services: defaultServices.map((s, i) => ({
    id: `service-${i + 1}`,
    title: s.title,
    description: s.description,
    icon: s.icon,
    capabilities: [...s.capabilities],
    enabled: true,
  })),
  servicesPage: [
    {
      heroBadge: "",
      heroTitle: "We build websites, software, SaaS, AI tools, and cloud systems.",
      heroSubtitle:
        "We work with product and engineering teams to ship customer portals, migrate cloud databases, and build internal AI tools with clear ownership.",
      slaMetric: "Bi-weekly",
      slaLabel: "Release cadence",
      metrics: [
        { id: "sm-1", value: "2 weeks", label: "Discovery & proof of concept" },
        { id: "sm-2", value: "Bi-weekly", label: "Production release cadence" },
        { id: "sm-3", value: "100% IP", label: "Authored in your repository" },
        { id: "sm-4", value: "Zero lock-in", label: "Standard containers & IaC" },
      ],
      strategicPillars: [
        {
          id: "spill-1",
          title: "Predictable Delivery",
          description:
            "Clear module boundaries, automated integration tests, and reproducible CI pipelines keep weekly releases moving without surprises.",
          icon: "Rocket",
          bullet: "Automated checks and staged rollouts",
        },
        {
          id: "spill-2",
          title: "Grounded AI Workflows",
          description:
            "Retrieval pipelines, structured outputs, and prompt evaluations connected to your internal documents and existing permissions.",
          icon: "Brain",
          bullet: "Source citations and access controls",
        },
        {
          id: "spill-3",
          title: "Clean Data Pipelines",
          description:
            "Event streaming, API gateways, and schema migrations designed to keep downstream warehouses and services in sync.",
          icon: "Database",
          bullet: "Idempotent ingestion and monitoring",
        },
      ],
      faqs: [
        {
          id: "faq-s-1",
          q: "How do you handle intellectual property, source repositories, and code handover?",
          a: "All code, architecture schemas, and infrastructure configuration belong to your organization from day one. Work happens directly inside your private GitHub or GitLab repositories.",
        },
        {
          id: "faq-s-2",
          q: "What security standards and regulatory compliance frameworks do you build against?",
          a: "We align builds with SOC2 Type II, ISO 27001, HIPAA, and GDPR requirements, integrating automated dependency checks, static analysis, and least-privilege IAM policies.",
        },
        {
          id: "faq-s-3",
          q: "How does your team integrate with our internal engineering squad?",
          a: "We join your existing Jira or Linear board, pull request workflow, and weekly demos so architecture decisions and code context stay inside your team.",
        },
        {
          id: "faq-s-4",
          q: "What is your typical timeline from architectural discovery to production rollout?",
          a: "Engagements usually open with a 2-week discovery and technical spike, followed by bi-weekly production releases over 6 to 12 weeks.",
        },
      ],
      processSteps: defaultProcessSteps.map((ps) => ({
        id: `ps-${ps.step}`,
        step: ps.step,
        title: ps.title,
        description: ps.description,
      })),
    },
  ],
  projects: defaultProjects.map((p, i) => ({
    id: `proj-${i + 1}`,
    title: p.title,
    category: p.category,
    metrics: p.metrics,
    description: p.description,
    tags: [...p.tags],
    image: p.image,
    featuredOnHome: i < 4,
  })),
  workPage: {
    heroBadge: "",
    heroTitle: "Selected engineering engagements",
    heroSubtitle:
      "Production web software, multi-cloud migrations, and internal AI search tools built alongside client engineering teams.",
  },
  aboutPage: {
    heroBadge: "",
    heroTitle: "Senior software engineering without agency handoffs",
    heroSubtitle: defaultSiteConfig.description,
    foundingConvictionTitle: "Senior engineers from kickoff through production handover",
    foundingConvictionText:
      "We started Factual Technologies so teams hiring outside engineering help get experienced builders who write production code directly inside their codebase.",
    narrativeParagraphs: [
      "Many software consultancies pitch senior leads during discovery and hand delivery off to junior staff once a contract starts. We keep our pods small and staff every engagement with experienced engineers.",
      "Our team works directly inside your issue tracker, pull requests, and staging environments—pairing with your leads rather than operating behind account managers.",
      "When a project wraps, your team inherits readable architecture, test coverage, and runbooks they can maintain independently.",
    ],
    visionMission: {
      visionTitle: "How we build AI systems",
      visionText:
        "Internal AI software only works when outputs are testable, permissions are enforced, and answers link back to primary records.",
      visionBullets: [
        "Evaluation suites run on every prompt and model change",
        "Document retrieval scoped to existing user permissions",
      ],
      missionTitle: "How we run projects",
      missionText:
        "Clear scoping up front, small pull requests every day, and honest estimates when requirements shift.",
      missionBullets: [
        "Weekly demos running in staging",
        "Zero proprietary runtime dependencies",
      ],
    },
    values: [
      {
        id: "val-1",
        title: "Systems Depth",
        description:
          "Hands-on experience with database indexing, distributed queues, API latency, and infrastructure automation.",
      },
      {
        id: "val-2",
        title: "Built for Operations",
        description:
          "Structured logging, alerting thresholds, and rollback paths included before code reaches production.",
      },
      {
        id: "val-3",
        title: "Compliance Ready",
        description:
          "Familiarity with healthcare and financial audit controls translated directly into Terraform and CI guardrails.",
      },
      {
        id: "val-4",
        title: "Direct Collaboration",
        description:
          "Shared Slack channels, transparent repositories, and direct access to the engineers shipping the work.",
      },
    ],
    teamMembers: [
      {
        id: "team-1",
        name: "Priyanshu Rai",
        role: "Principal Systems Architect",
        bio: "Designs and ships production web platforms, permission-scoped AI retrieval systems, and multi-cloud Kubernetes infrastructure alongside client teams.",
        specialties: ["AI Systems & RAG", "Distributed Architecture", "Cloud & DevSecOps"],
      },
    ],
  },
  contactPage: {
    heroBadge: "",
    heroTitle: "Tell us what you are building",
    heroSubtitle:
      "Share your technical goals, timeline, and stack. An engineering partner will reply within four business hours.",
    officeAddress: defaultSiteConfig.address,
    phone: defaultSiteConfig.phone,
    email: defaultSiteConfig.email,
    businessHours: "Monday - Friday, 10:00 AM - 7:00 PM IST",
    responseTime: "Within 4 business hours",
    timeline: [
      {
        id: "tl-1",
        phase: "Same day",
        timeframe: "Within 4 hours",
        title: "Technical review",
        description:
          "An engineering lead reviews your message and notes architectural questions before the introductory call.",
        icon: "Users",
      },
      {
        id: "tl-2",
        phase: "Days 1-2",
        timeframe: "30 minutes",
        title: "Discovery call",
        description:
          "We walk through system constraints, team structure, timeline expectations, and integration boundaries.",
        icon: "Phone",
      },
      {
        id: "tl-3",
        phase: "Days 3-5",
        timeframe: "Written plan",
        title: "Scope & proposal",
        description:
          "You receive a concise engineering plan with milestones, staffing, and fixed or sprint pricing.",
        icon: "CheckCircle",
      },
    ],
    faqs: [
      {
        id: "faq-c-1",
        q: "How quickly can your team begin an engagement?",
        a: "Following an initial discovery session, we typically stand up dedicated sprint teams within 5 to 10 business days.",
      },
      {
        id: "faq-c-2",
        q: "Do you sign NDAs prior to discovery calls?",
        a: "Yes. We execute mutual non-disclosure agreements before reviewing technical schematics, codebases, or proprietary domain data.",
      },
      {
        id: "faq-c-3",
        q: "Where are your engineering partners located?",
        a: "Our core engineering team operates from Kutch, Gujarat, India, partnering with clients globally.",
      },
    ],
  },
  testimonials: defaultTestimonials.map((t, i) => ({
    id: `test-${i + 1}`,
    quote: t.quote,
    author: t.author,
    role: t.role,
    company: t.company,
    avatar: t.avatar || "",
    ...(TESTIMONIAL_DEFAULT_METRICS[i] || TESTIMONIAL_DEFAULT_METRICS[0]),
  })),
  techStack: {
    marqueeSpeed: 45,
    reverseSpeed: 45,
  },
  clients: [
    "TechCorp Systems",
    "InnovateLabs",
    "DataFlow Global",
    "CloudFirst",
    "NeuralPath",
    "ScaleUp Enterprise",
    "CyberForge",
    "QuantumEdge",
  ],
  meta: {
    name: defaultSiteConfig.name,
    tagline: defaultSiteConfig.tagline,
    description: defaultSiteConfig.description,
    email: defaultSiteConfig.email,
    phone: defaultSiteConfig.phone,
    address: defaultSiteConfig.address,
    copyright: "© 2026 Factual Technologies. All rights reserved.",
    announcementEnabled: false,
    announcementText: "",
    announcementLink: "/services",
    socialLinkedIn: "",
    socialTwitter: "",
    socialGitHub: "",
    navLinks: [
      { id: "nav-1", label: "Home", href: "/" },
      { id: "nav-2", label: "Services", href: "/services" },
      { id: "nav-3", label: "Work", href: "/work" },
      { id: "nav-4", label: "Blog", href: "/blog" },
      { id: "nav-5", label: "About", href: "/about" },
      { id: "nav-6", label: "Contact", href: "/contact" },
    ],
    footerCapabilityLinks: [
      { id: "fcap-1", label: "Digital Product Engineering", href: "/services/digital-product-engineering" },
      { id: "fcap-2", label: "AI Systems & Automation", href: "/services/ai-systems-automation" },
      { id: "fcap-3", label: "Cloud Infrastructure & Data", href: "/services/cloud-infrastructure-data" },
    ],
  },
  ctaBanner: {
    enabled: true,
    highlights: [
      "Code authored in your repository",
      "Direct access to senior engineers",
      "Weekly staging builds",
    ],
    badge: "",
    title: "Discuss your upcoming software roadmap",
    subtitle:
      "Tell us what you are building or migrating. An engineering lead will review your note and reply the same day.",
    buttonText: "Schedule a call",
    buttonHref: "/contact",
    secondaryCtaText: "See case studies",
    secondaryCtaHref: "/work",
  },
  legal: DEFAULT_LEGAL_CONTENT,
  depthCarousel: DEFAULT_DEPTH_CAROUSEL,
  scrollStack: DEFAULT_SCROLL_STACK,
  driftWall: DEFAULT_DRIFT_WALL,
  navbar: DEFAULT_NAVBAR,
  clientsSection: DEFAULT_CLIENTS_SECTION,
  footer: DEFAULT_FOOTER,
  backToTop: DEFAULT_BACK_TO_TOP,
  servicesShowcase: DEFAULT_SERVICES_SHOWCASE,
  manifesto: DEFAULT_MANIFESTO,
  approach: DEFAULT_APPROACH,
  workflowStage: DEFAULT_WORKFLOW_STAGE,
  testimonialsSection: DEFAULT_TESTIMONIALS_SECTION,
  engagementBenefits: DEFAULT_ENGAGEMENT_BENEFITS,
  latestInsights: DEFAULT_LATEST_INSIGHTS,
  faqIntro: DEFAULT_FAQ_INTRO,
  workSection: DEFAULT_WORK_SECTION,
  designGallery: DEFAULT_DESIGN_GALLERY,
  messages: [],
};

/** Merges partial persisted site content with complete defaults and safe link sanitization. */
export function mergeSiteContent(parsed: Partial<FullSiteContent> | null | undefined): FullSiteContent {
  if (!parsed) return DEFAULT_SITE_CONTENT;
  const rawHero: Partial<HeroContent> = parsed.hero || {};
  const rawHeroMediaType = rawHero.mediaType;
  const heroMediaType: HeroMediaType =
    rawHeroMediaType === "image" || rawHeroMediaType === "video" ? rawHeroMediaType : "none";
  const heroMediaUrl = sanitizeSafeUrl(rawHero.mediaUrl, "");
  const heroMediaAlt = typeof rawHero.mediaAlt === "string" ? rawHero.mediaAlt.trim().slice(0, 160) : "";
  const heroMediaFit: HeroMediaFit =
    rawHero.mediaFit === "contain" || rawHero.mediaFit === "fill" ? rawHero.mediaFit : "cover";
  const heroMediaPosition: HeroMediaPosition =
    rawHero.mediaPosition === "top" ||
    rawHero.mediaPosition === "bottom" ||
    rawHero.mediaPosition === "left" ||
    rawHero.mediaPosition === "right"
      ? rawHero.mediaPosition
      : "center";
  const heroMediaBgColor = sanitizeHexColor(rawHero.mediaBgColor, DEFAULT_HERO_BG.mediaBgColor);
  const heroMediaOverlayColor = sanitizeHexColor(
    rawHero.mediaOverlayColor,
    DEFAULT_HERO_BG.mediaOverlayColor
  );
  const heroMediaOverlay = clampFinite(rawHero.mediaOverlay, 0, 85, DEFAULT_HERO_BG.mediaOverlay);
  const heroMediaBlur = clampFinite(rawHero.mediaBlur, 0, 16, DEFAULT_HERO_BG.mediaBlur);
  const heroMediaZoom = clampFinite(rawHero.mediaZoom, 100, 140, DEFAULT_HERO_BG.mediaZoom);
  const heroTextTone: HeroTextTone =
    rawHero.heroTextTone === "light" || rawHero.heroTextTone === "dark"
      ? rawHero.heroTextTone
      : "auto";
  const heroHeight: HeroHeightPreset =
    rawHero.heroHeight === "compact" || rawHero.heroHeight === "tall" || rawHero.heroHeight === "full"
      ? rawHero.heroHeight
      : "standard";
  const heroTextAlign: HeroTextAlign =
    rawHero.heroTextAlign === "left" || rawHero.heroTextAlign === "right"
      ? rawHero.heroTextAlign
      : "center";
  const heroTextVertical: HeroTextVertical =
    rawHero.heroTextVertical === "top" || rawHero.heroTextVertical === "bottom"
      ? rawHero.heroTextVertical
      : "center";
  const mergedHero: HeroContent = {
    enabled: typeof rawHero.enabled === "boolean" ? rawHero.enabled : true,
    eyebrow: typeof rawHero.eyebrow === "string" ? rawHero.eyebrow : DEFAULT_SITE_CONTENT.hero.eyebrow,
    headlinePrefix:
      typeof rawHero.headlinePrefix === "string"
        ? rawHero.headlinePrefix
        : DEFAULT_SITE_CONTENT.hero.headlinePrefix,
    rotatingPhrases: Array.isArray(rawHero.rotatingPhrases)
      ? rawHero.rotatingPhrases
      : DEFAULT_SITE_CONTENT.hero.rotatingPhrases,
    subtitle:
      typeof rawHero.subtitle === "string" ? rawHero.subtitle : DEFAULT_SITE_CONTENT.hero.subtitle,
    primaryCtaText:
      typeof rawHero.primaryCtaText === "string"
        ? rawHero.primaryCtaText
        : DEFAULT_SITE_CONTENT.hero.primaryCtaText,
    primaryCtaLink: sanitizeSafeUrl(
      rawHero.primaryCtaLink,
      DEFAULT_SITE_CONTENT.hero.primaryCtaLink
    ),
    secondaryCtaText:
      typeof rawHero.secondaryCtaText === "string"
        ? rawHero.secondaryCtaText
        : DEFAULT_SITE_CONTENT.hero.secondaryCtaText,
    secondaryCtaLink: sanitizeSafeUrl(
      rawHero.secondaryCtaLink,
      DEFAULT_SITE_CONTENT.hero.secondaryCtaLink
    ),
    mediaType: heroMediaType,
    mediaUrl: heroMediaUrl,
    mediaAlt: heroMediaAlt,
    mediaFit: heroMediaFit,
    mediaPosition: heroMediaPosition,
    mediaBgColor: heroMediaBgColor,
    mediaOverlayColor: heroMediaOverlayColor,
    mediaOverlay: heroMediaOverlay,
    mediaBlur: heroMediaBlur,
    mediaZoom: heroMediaZoom,
    mediaVideoAutoplay: rawHero.mediaVideoAutoplay !== false,
    mediaVideoMuted: rawHero.mediaVideoMuted !== false,
    mediaVideoLoop: rawHero.mediaVideoLoop !== false,
    heroTextTone,
    heroHeight,
    heroTextAlign,
    heroTextVertical,
    headlineColor: sanitizeHexColor(rawHero.headlineColor, ""),
    subtitleColor: sanitizeHexColor(rawHero.subtitleColor, ""),
    primaryBtnBg: sanitizeHexColor(rawHero.primaryBtnBg, ""),
    primaryBtnText: sanitizeHexColor(rawHero.primaryBtnText, ""),
    secondaryBtnBg: sanitizeHexColor(rawHero.secondaryBtnBg, ""),
    secondaryBtnText: sanitizeHexColor(rawHero.secondaryBtnText, ""),
    secondaryBtnBorder: sanitizeHexColor(rawHero.secondaryBtnBorder, ""),
  };
  const rawNavLinks =
    parsed.meta?.navLinks && parsed.meta.navLinks.length > 0
      ? parsed.meta.navLinks
      : DEFAULT_SITE_CONTENT.meta.navLinks;
  const hasBlogLink = rawNavLinks.some((l) => l.href === "/blog");
  const normalizedNavLinks = hasBlogLink
    ? rawNavLinks
    : (() => {
        const contactIdx = rawNavLinks.findIndex((l) => l.href === "/contact");
        const blogItem: NavLinkContent = { id: "nav-blog", label: "Blog", href: "/blog" };
        if (contactIdx >= 0) {
          return [...rawNavLinks.slice(0, contactIdx), blogItem, ...rawNavLinks.slice(contactIdx)];
        }
        return [...rawNavLinks, blogItem];
      })();

  const rawCapabilities =
    parsed.meta?.footerCapabilityLinks && parsed.meta.footerCapabilityLinks.length > 0
      ? parsed.meta.footerCapabilityLinks
      : DEFAULT_SITE_CONTENT.meta.footerCapabilityLinks;

  const mergedMeta = {
    ...DEFAULT_SITE_CONTENT.meta,
    ...(parsed.meta || {}),
    navLinks: normalizedNavLinks,
    footerCapabilityLinks: rawCapabilities.map((cap) => {
      if (cap.href === "/services") {
        const lower = cap.label.toLowerCase();
        if (lower.includes("ai")) return { ...cap, href: "/services/ai-systems-automation" };
        if (lower.includes("cloud") || lower.includes("data")) return { ...cap, href: "/services/cloud-infrastructure-data" };
        if (lower.includes("product")) return { ...cap, href: "/services/digital-product-engineering" };
      }
      return cap;
    }),
  };
  const mergedBanner = { ...DEFAULT_SITE_CONTENT.ctaBanner!, ...(parsed.ctaBanner || {}) };

  const parsedRest = { ...(parsed || {}) } as Record<string, unknown>;
  delete parsedRest.stats;
  delete parsedRest.flexCarousel;

  return {
    ...DEFAULT_SITE_CONTENT,
    ...(parsedRest as Partial<FullSiteContent>),
    hero: {
      ...mergedHero,
      primaryCtaLink: sanitizeSafeUrl(mergedHero.primaryCtaLink, "/contact"),
      secondaryCtaLink: sanitizeSafeUrl(mergedHero.secondaryCtaLink, "/work"),
    },
    servicesPage: (parsed.servicesPage || DEFAULT_SITE_CONTENT.servicesPage).map((sp, i) => ({
      ...DEFAULT_SITE_CONTENT.servicesPage[i || 0],
      ...sp,
      metrics: sp.metrics ?? DEFAULT_SITE_CONTENT.servicesPage[0].metrics,
      strategicPillars: sp.strategicPillars ?? DEFAULT_SITE_CONTENT.servicesPage[0].strategicPillars,
      processSteps: sp.processSteps ?? DEFAULT_SITE_CONTENT.servicesPage[0].processSteps,
      faqs: sp.faqs || DEFAULT_SITE_CONTENT.servicesPage[0].faqs,
    })),
    projects: (parsed.projects || DEFAULT_SITE_CONTENT.projects).map((p, i) => {
      const fallbackProject = DEFAULT_SITE_CONTENT.projects[i];
      const staleImage = !p.image || /^\/projects\/(project-\d+|fleet|fintech)\.jpg$/.test(p.image);
      const chosenImage = staleImage && fallbackProject ? fallbackProject.image : p.image;
      return {
        ...p,
        image: sanitizeSafeUrl(chosenImage, "/projects/regulatory-search.jpg"),
      };
    }),
    workPage: { ...DEFAULT_SITE_CONTENT.workPage, ...(parsed.workPage || {}) },
    aboutPage: {
      ...DEFAULT_SITE_CONTENT.aboutPage,
      ...(parsed.aboutPage || {}),
      narrativeParagraphs: parsed.aboutPage?.narrativeParagraphs ?? DEFAULT_SITE_CONTENT.aboutPage.narrativeParagraphs,
      visionMission: {
        ...DEFAULT_SITE_CONTENT.aboutPage.visionMission,
        ...(parsed.aboutPage?.visionMission || {}),
      },
      values: parsed.aboutPage?.values || DEFAULT_SITE_CONTENT.aboutPage.values,
      teamMembers: parsed.aboutPage?.teamMembers ?? DEFAULT_SITE_CONTENT.aboutPage.teamMembers,
    },
    contactPage: {
      ...DEFAULT_SITE_CONTENT.contactPage,
      ...(parsed.contactPage || {}),
      timeline: parsed.contactPage?.timeline ?? DEFAULT_SITE_CONTENT.contactPage.timeline,
      faqs: parsed.contactPage?.faqs || DEFAULT_SITE_CONTENT.contactPage.faqs,
    },
    testimonials: (parsed.testimonials || DEFAULT_SITE_CONTENT.testimonials).map((t, idx) => {
      const match = DEFAULT_SITE_CONTENT.testimonials.find((d) => d.author === t.author);
      const fallbackMetrics = TESTIMONIAL_DEFAULT_METRICS[idx % TESTIMONIAL_DEFAULT_METRICS.length];
      const rawAvatar = t.avatar || match?.avatar;
      return {
        ...t,
        avatar: rawAvatar ? sanitizeSafeUrl(rawAvatar, "") || undefined : undefined,
        rating: clampFinite(t.rating, 1, 5, match?.rating ?? fallbackMetrics.rating),
        metricOneValue: t.metricOneValue ?? match?.metricOneValue ?? "",
        metricOneLabel: t.metricOneLabel ?? match?.metricOneLabel ?? "",
        metricTwoValue: t.metricTwoValue ?? match?.metricTwoValue ?? "",
        metricTwoLabel: t.metricTwoLabel ?? match?.metricTwoLabel ?? "",
      };
    }),
    ctaBanner: {
      ...mergedBanner,
      enabled: typeof mergedBanner.enabled === "boolean" ? mergedBanner.enabled : true,
      highlights: Array.isArray(mergedBanner.highlights)
        ? mergedBanner.highlights.filter((h): h is string => typeof h === "string" && h.trim().length > 0).map((h) => h.trim().slice(0, 100))
        : DEFAULT_SITE_CONTENT.ctaBanner?.highlights,
      buttonHref: sanitizeSafeUrl(mergedBanner.buttonHref, "/contact"),
      secondaryCtaHref: sanitizeSafeUrl(mergedBanner.secondaryCtaHref, "/work"),
    },
    meta: {
      ...mergedMeta,
      announcementLink: sanitizeSafeUrl(mergedMeta.announcementLink, "/services"),
      socialLinkedIn: mergedMeta.socialLinkedIn ? sanitizeSafeUrl(mergedMeta.socialLinkedIn, "", { allowRelative: false }) : "",
      socialTwitter: mergedMeta.socialTwitter ? sanitizeSafeUrl(mergedMeta.socialTwitter, "", { allowRelative: false }) : "",
      socialGitHub: mergedMeta.socialGitHub ? sanitizeSafeUrl(mergedMeta.socialGitHub, "", { allowRelative: false }) : "",
    
      navLinks: mergedMeta.navLinks.map((l) => ({
        ...l,
        href: sanitizeSafeUrl(l.href, "/"),
      })),
      footerCapabilityLinks: mergedMeta.footerCapabilityLinks.map((l) => ({
        ...l,
        href: sanitizeSafeUrl(l.href, "/services"),
      })),
    },
    techStack: { ...DEFAULT_SITE_CONTENT.techStack, ...(parsed.techStack || {}) },
    depthCarousel: sanitizeDepthCarousel(parsed.depthCarousel),
    scrollStack: sanitizeScrollStack(parsed.scrollStack),
    driftWall: sanitizeDriftWall(parsed.driftWall),
    navbar: sanitizeNavbar(parsed.navbar),
    clientsSection: sanitizeClientsSection(parsed.clientsSection),
    footer: sanitizeFooter(parsed.footer),
    backToTop: sanitizeBackToTop(parsed.backToTop),
    servicesShowcase: sanitizeServicesShowcase(parsed.servicesShowcase),
    servicePillars: sanitizeServicePillars(parsed.servicePillars),
    products: sanitizeProducts(parsed.products),
    manifesto: sanitizeManifesto(parsed.manifesto),
    approach: sanitizeApproach(parsed.approach),
    workflowStage: sanitizeWorkflowStage(parsed.workflowStage),
    testimonialsSection: sanitizeTestimonialsSection(parsed.testimonialsSection),
    engagementBenefits: sanitizeEngagementBenefits(parsed.engagementBenefits),
    latestInsights: sanitizeLatestInsights(parsed.latestInsights),
    faqIntro: sanitizeFaqIntro(parsed.faqIntro),
    workSection: sanitizeWorkSection(parsed.workSection),
    designGallery: sanitizeDesignGallery(parsed.designGallery),
    legal: {
      ...DEFAULT_LEGAL_CONTENT,
      ...(parsed.legal || {}),
      dataPurposes: parsed.legal?.dataPurposes ?? DEFAULT_LEGAL_CONTENT.dataPurposes,
    },
    messages: Array.isArray(parsed.messages) ? parsed.messages : [],
  };
}
