export type AdminTabId =
  // Site-Wide (Global)
  | "global_navbar"
  | "global_footer"
  // Homepage (Exact top-to-bottom order matching live page)
  | "hero"
  | "home_marquee"
  | "home_manifesto"
  | "home_services"
  | "home_approach"
  | "home_workflow"
  | "home_products"
  | "home_work_deck"
  | "home_tech_wall"
  | "home_design"
  | "home_testimonials"
  | "home_engagement"
  | "home_insights"
  | "home_faq"
  | "home_cta"
  // Subpages
  | "services_page"
  | "products_page"
  | "work_page"
  | "about_page"
  | "contact_page"
  | "legal_compliance"
  // Operations
  | "messages"
  | "backup_restore";

export type AdminGroupId = "global" | "homepage" | "pages" | "operations";

export interface AdminNavEntry {
  id: AdminTabId;
  group: AdminGroupId;
  label: string;
  shortLabel?: string;
  route: string;
  liveUrl: string;
  description: string;
  order?: string;
}

export const ADMIN_GROUPS: Array<{ id: AdminGroupId; label: string }> = [
  { id: "global", label: "Site-Wide" },
  { id: "homepage", label: "Homepage (Top to Bottom)" },
  { id: "pages", label: "Pages" },
  { id: "operations", label: "Operations" },
];

export const ADMIN_NAV_ENTRIES: AdminNavEntry[] = [
  // Site-Wide
  {
    id: "global_navbar",
    group: "global",
    label: "Navbar & Floating Dock",
    route: "All pages",
    liveUrl: "/",
    description: "Top bar, announcement strip, bottom dock, pop-out menu colors, and navigation routes.",
  },
  {
    id: "global_footer",
    group: "global",
    label: "Footer & Socials",
    route: "All pages",
    liveUrl: "/",
    description: "Copyright line, footer description, and social media URLs.",
  },

  // Homepage (exact top-to-bottom order matching HomeClient.tsx)
  {
    id: "hero",
    group: "homepage",
    order: "01",
    label: "Hero Section",
    route: "/ (Top)",
    liveUrl: "/",
    description: "Headline, rotating phrases, subtitle, CTAs, background media, colors, and text position.",
  },
  {
    id: "home_marquee",
    group: "homepage",
    order: "02",
    label: "Partner Marquee",
    route: "/",
    liveUrl: "/",
    description: "Scrolling partner or client names displayed directly beneath the hero.",
  },
  {
    id: "home_manifesto",
    group: "homepage",
    order: "03",
    label: "Manifesto",
    route: "/",
    liveUrl: "/",
    description: "Scroll-reveal statement, tilted highlight badges, and benchmark strip.",
  },
  {
    id: "home_services",
    group: "homepage",
    order: "04",
    label: "Services Stack",
    route: "/#services",
    liveUrl: "/#services",
    description: "Card height, spacing, tilt, blur, and scroll-stack settings for service cards.",
  },
  {
    id: "home_approach",
    group: "homepage",
    order: "05",
    label: "Approach Track",
    route: "/",
    liveUrl: "/",
    description: "Horizontal scroll track headline, travel distance, and approach cards.",
  },
  {
    id: "home_workflow",
    group: "homepage",
    order: "06",
    label: "Workflow Stage",
    route: "/",
    liveUrl: "/",
    description: "Four-tab engineering workflow section headline, tabs, and pin height.",
  },
  {
    id: "home_products",
    group: "homepage",
    order: "07",
    label: "Products Carousel",
    route: "/#products",
    liveUrl: "/products",
    description: "3D depth carousel controls for SancharOne, JewelFlows, and RestroOne.",
  },
  {
    id: "home_work_deck",
    group: "homepage",
    order: "08",
    label: "Case Studies Deck",
    route: "/#work",
    liveUrl: "/#work",
    description: "Featured case studies section heading, CTAs, and per-card scroll height.",
  },
  {
    id: "home_tech_wall",
    group: "homepage",
    order: "09",
    label: "Tech Stack Wall",
    route: "/#tech-stack",
    liveUrl: "/#tech-stack",
    description: "3D perspective tile wall layout, speed, tint, and hover behavior.",
  },
  {
    id: "home_design",
    group: "homepage",
    order: "10",
    label: "Design Gallery",
    route: "/",
    liveUrl: "/",
    description: "Masonry showcase grid, hover presets, captions, and image cards.",
  },
  {
    id: "home_testimonials",
    group: "homepage",
    order: "11",
    label: "Testimonials",
    route: "/",
    liveUrl: "/",
    description: "Section heading settings and client quote entries.",
  },
  {
    id: "home_engagement",
    group: "homepage",
    order: "12",
    label: "Engagement Benefits",
    route: "/",
    liveUrl: "/",
    description: "Interactive hub cards, routing timings, headline, and CTA.",
  },
  {
    id: "home_insights",
    group: "homepage",
    order: "13",
    label: "Latest Insights",
    route: "/",
    liveUrl: "/",
    description: "Homepage blog strip headline, CTA label, and number of articles.",
  },
  {
    id: "home_faq",
    group: "homepage",
    order: "14",
    label: "FAQ Intro",
    route: "/#faq",
    liveUrl: "/#faq",
    description: "FAQ section headline and sticky intro call booking card.",
  },
  {
    id: "home_cta",
    group: "homepage",
    order: "15",
    label: "Bottom CTA Banner",
    route: "/",
    liveUrl: "/",
    description: "Closing call-to-action headline, subtitle, and button links.",
  },

  // Subpages
  {
    id: "services_page",
    group: "pages",
    label: "Services Page",
    route: "/services",
    liveUrl: "/services",
    description: "Hero copy, metrics strip, delivery steps, core service pages, and FAQs.",
  },
  {
    id: "products_page",
    group: "pages",
    label: "Products Page",
    route: "/products",
    liveUrl: "/products",
    description: "Manage software products, workflows, demo checklists, and product FAQs.",
  },
  {
    id: "work_page",
    group: "pages",
    label: "Work Page",
    route: "/work",
    liveUrl: "/work",
    description: "Portfolio hero copy and case studies list.",
  },
  {
    id: "about_page",
    group: "pages",
    label: "About Page",
    route: "/about",
    liveUrl: "/about",
    description: "Manifesto narrative, vision/mission, engineering values, and leadership.",
  },
  {
    id: "contact_page",
    group: "pages",
    label: "Contact Page",
    route: "/contact",
    liveUrl: "/contact",
    description: "Office details, engagement timeline, and contact FAQs.",
  },
  {
    id: "legal_compliance",
    group: "pages",
    label: "Legal & DPDP",
    route: "/privacy & /terms",
    liveUrl: "/privacy",
    description: "Consent banner, policy version, grievance officer, and consent logs.",
  },

  // Operations
  {
    id: "messages",
    group: "operations",
    label: "Inbound Messages",
    route: "Contact intake",
    liveUrl: "/contact",
    description: "Review inbound contact submissions and unread inquiries.",
  },
  {
    id: "backup_restore",
    group: "operations",
    label: "Snapshots & Backups",
    route: "System store",
    liveUrl: "/",
    description: "Create point-in-time snapshots, rollback revisions, and export JSON backups.",
  },
];

const LEGACY_TAB_ALIASES: Record<string, AdminTabId> = {
  home_sections: "home_marquee",
  site_meta: "global_navbar",
};

const VALID_TAB_IDS = new Set<string>(ADMIN_NAV_ENTRIES.map((e) => e.id));

export function resolveAdminTab(raw: string | null | undefined): AdminTabId | null {
  if (!raw) return null;
  if (LEGACY_TAB_ALIASES[raw]) return LEGACY_TAB_ALIASES[raw];
  return VALID_TAB_IDS.has(raw) ? (raw as AdminTabId) : null;
}

export function getAdminNavEntry(tab: AdminTabId): AdminNavEntry {
  return ADMIN_NAV_ENTRIES.find((entry) => entry.id === tab) ?? ADMIN_NAV_ENTRIES[4];
}
