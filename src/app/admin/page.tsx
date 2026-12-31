'use client';

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import Button from "@/components/ui/Button";
import SpotlightCard from "@/components/ui/SpotlightCard";
import {
  BarChart3,
  Briefcase,
  Layers,
  Repeat,
  Globe,
  Mail,
  ExternalLink,
  Save,
  RotateCcw,
  CheckCircle2,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Check,
  TrendingUp,
  Cpu,
  Info,
  Sliders,
  Palette,
  FileText,
  Building,
  HelpCircle,
  Clock,
  Phone,
  Compass,
  Download,
  Upload,
  History,
  Monitor,
  Tablet,
  Smartphone,
  Search,
  X,
  AlertTriangle,
  Copy,
  ChevronDown,
  ShieldCheck,
} from "lucide-react";
import {
  DEFAULT_APPROACH,
  DEFAULT_BACK_TO_TOP,
  DEFAULT_CLIENTS_SECTION,
  DEFAULT_FOOTER,
  DEFAULT_NAVBAR,
  DEFAULT_DEPTH_CAROUSEL,
  DEFAULT_DRIFT_WALL,
  DEFAULT_ENGAGEMENT_BENEFITS,
  DEFAULT_FAQ_INTRO,
  DEFAULT_DESIGN_GALLERY,
  DEFAULT_HERO_BG,
  DEFAULT_LATEST_INSIGHTS,
  DEFAULT_MANIFESTO,
  DEFAULT_SCROLL_STACK,
  DEFAULT_TESTIMONIALS_SECTION,
  DEFAULT_WORKFLOW_STAGE,
  DEFAULT_WORK_SECTION,
  useSiteContent,
  ServiceContent,
  ProjectContent,
  FAQContent,
  BackToTopConfig,
  ClientsMarqueeConfig,
  FooterConfig,
  NavbarConfig,
  DepthCarouselConfig,
  DesignGalleryConfig,
  DriftWallConfig,
  ScrollStackConfig,
  ProcessStepContent,
  AboutValueContent,
  SiteSnapshot,
} from "@/lib/site-store";
import LegalComplianceEditor from "@/components/admin/LegalComplianceEditor";
import FooterCustomizer from "@/components/admin/FooterCustomizer";
import NavbarCustomizer from "@/components/admin/NavbarCustomizer";
import HeroBgCustomizer from "@/components/admin/HeroBgCustomizer";
import DepthCarouselCustomizer from "@/components/admin/DepthCarouselCustomizer";
import DriftWallCustomizer from "@/components/admin/DriftWallCustomizer";
import DesignGalleryCustomizer from "@/components/admin/DesignGalleryCustomizer";
import ImageUploadButton from "@/components/admin/ImageUploadButton";
import { ProductsEditor, ServicePillarsEditor } from "@/components/admin/CatalogCrudEditors";
import HomeExperienceEditors, {
  type HomeExperienceSectionKey,
  TestimonialsSectionSettings,
} from "@/components/admin/HomeExperienceEditors";
import {
  ADMIN_GROUPS,
  type AdminTabId,
  getAdminNavEntry,
  resolveAdminTab,
} from "@/lib/admin-nav";
import ScrollStackCustomizer from "@/components/admin/ScrollStackCustomizer";

type ActiveTab = AdminTabId;

let clientItemSeq = 0;

function createClientItemId(prefix: string): string {
  clientItemSeq += 1;
  return `${prefix}-${Date.now()}-${clientItemSeq}`;
}

export default function AdminWebsiteControllerPage() {
  const {
    content,
    isLoaded,
    snapshots,
    saveStatus,
    saveError,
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
    updateDepthCarousel,
    updateScrollStack,
    updateDriftWall,
    updateClientsSection,
    updateFooter,
    updateBackToTop,
    updateNavbar,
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
    addNavLink,
    updateNavLink,
    deleteNavLink,
    addFooterCapabilityLink,
    updateFooterCapabilityLink,
    deleteFooterCapabilityLink,
    deleteMessage,
    markMessageRead,
    createSnapshot,
    restoreSnapshot,
    deleteSnapshot,
    exportBackupJSON,
    importBackupJSON,
    resetDefaults,
  } = useSiteContent();

  const [activeTab, setActiveTab] = useState<ActiveTab>("hero");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Global Search Filter
  const [searchQuery, setSearchQuery] = useState("");

  // Modal Discriminated Union (enforces mutual exclusion and scoped state)
  type CmsModalState =
    | { kind: "closed" }
    | { kind: "preview" }
    | { kind: "import "; jsonText: string; error: string | null }
    | { kind: "add_testimonial" }
    | { kind: "confirm_delete"; title: string; description: string; confirmLabel?: string; onConfirm: () => void };

  const [modalState, setModalState] = useState<CmsModalState>({ kind: "closed" });

  // Testimonial Form State
  const [newTestimonialData, setNewTestimonialData] = useState({
    quote: "",
    author: "",
    role: "",
    company: "",
    avatar: "",
    rating: 5,
    metricOneValue: "",
    metricOneLabel: "",
    metricTwoValue: "",
    metricTwoLabel: "",
  });

  // Device Preview Emulator Mode
  const [previewDevice, setPreviewDevice] = useState<"desktop" |"tablet" |"mobile">("desktop");

  // Snapshot Creation & File Upload Ref
  const [newSnapshotName, setNewSnapshotName] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const fileReadTokenRef = useRef(0);

  const showPreviewModal = modalState.kind === "preview";
  const showImportModal = modalState.kind === "import ";
  const showAddTestimonialModal = modalState.kind === "add_testimonial";
  const deleteConfirm =
    modalState.kind === "confirm_delete"
      ? {
          isOpen: true,
          title: modalState.title,
          description: modalState.description,
          confirmLabel: modalState.confirmLabel,
          onConfirm: modalState.onConfirm,
        }
      : null;

  const closeAllModals = useCallback(() => {
    fileReadTokenRef.current += 1;
    setModalState({ kind: "closed" });
  }, []);

  const requestDelete = (
    title: string,
    description: string,
    onConfirm: () => void,
    confirmLabel?: string
  ) => {
    fileReadTokenRef.current += 1;
    setModalState({
      kind: "confirm_delete",
      title,
      description,
      confirmLabel,
      onConfirm: () => {
        onConfirm();
        setModalState({ kind: "closed" });
      },
    });
  };

  // Tab Sync with URL search params
  useEffect(() => {
    if (typeof window === "undefined") return;
    document.title ="Website Controller & CMS | Factual Console";

    const checkTab = () => {
      const params = new URLSearchParams(window.location.search);
      const resolved = resolveAdminTab(params.get("tab"));
      if (resolved) {
        setActiveTab(resolved);
      }
    };

    const handleTabEvent = (e: Event) => {
      const ce = e as CustomEvent<{ tab?: string }>;
      const resolved = resolveAdminTab(ce.detail?.tab);
      if (resolved) {
        setActiveTab(resolved);
      }
    };

    checkTab();
    window.addEventListener("popstate", checkTab);
    window.addEventListener("admin-tab-change", handleTabEvent);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeAllModals();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("popstate", checkTab);
      window.removeEventListener("admin-tab-change", handleTabEvent);
      window.removeEventListener("keydown", handleKeyDown);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      fileReadTokenRef.current += 1;
    };
  }, [closeAllModals]);

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", tab);
      window.history.replaceState({},"", url.toString());
      window.dispatchEvent(new CustomEvent("admin-tab-change", { detail: { tab } }));
    }
  };

  // Fallbacks for data structures
  const hero = content.hero;
  const testimonials = content.testimonials || [];
  const ctaBanner = content.ctaBanner || {
    badge: "Enterprise Engagement",
    title: "Ready to Engineer Your Next Competitive Advantage? ",
    subtitle:
"Partner with Factual Technologies to build resilient software, operationalize enterprise AI, and modernize distributed systems designed for the next decade.",
    buttonText: "Schedule a Consultation",
    buttonHref: "/contact",
    secondaryCtaText: "Explore Our Work",
    secondaryCtaHref: "/work",
  };

  const services = content.services || [];
  const sp = content.servicesPage?.[0] || {
    heroBadge: "Engineering Capabilities",
    heroTitle: "End-to-end capabilities engineered for durability and scale",
    heroSubtitle: "We partner with high-growth startups and established enterprises...",
    slaMetric: "Bi-weekly",
    slaLabel: "SLA Reliability",
    faqs: [],
    processSteps: [],
  };

  const projects = content.projects || [];
  const workPage = content.workPage || {
    heroBadge: "Case Studies & Portfolio",
    heroTitle: "Engineering engagements with verifiable business impact",
    heroSubtitle: "Production web software, multi-cloud migrations, and AI systems built for your engineering team.",
  };

  const aboutPage = content.aboutPage || {
    heroBadge: "About Factual Technologies",
    heroTitle: "Engineering discipline for mission-critical systems",
    heroSubtitle: "",
    foundingConvictionTitle: "Engineered for durability over hype",
    foundingConvictionText: "",
    values: [],
  };

  const contactPage = content.contactPage || {
    heroBadge: "Direct Engineering Intake",
    heroTitle: "Let's architect your next critical system",
    heroSubtitle: "",
    officeAddress: "",
    phone: "",
    email: "",
    businessHours: "",
    responseTime: "",
    faqs: [],
  };

  const depthCarousel = content.depthCarousel || DEFAULT_DEPTH_CAROUSEL;
  const scrollStack = content.scrollStack || DEFAULT_SCROLL_STACK;
  const driftWall = content.driftWall || DEFAULT_DRIFT_WALL;
  const clientsSection = content.clientsSection ?? DEFAULT_CLIENTS_SECTION;
  const footerCfg = content.footer ?? DEFAULT_FOOTER;
  const backToTopCfg = content.backToTop ?? DEFAULT_BACK_TO_TOP;
  const navbar = content.navbar ?? DEFAULT_NAVBAR;
  const manifesto = content.manifesto || DEFAULT_MANIFESTO;
  const approach = content.approach || DEFAULT_APPROACH;
  const workflowStage = content.workflowStage || DEFAULT_WORKFLOW_STAGE;
  const workSection = content.workSection || DEFAULT_WORK_SECTION;
  const designGallery = content.designGallery || DEFAULT_DESIGN_GALLERY;
  const testimonialsSection = content.testimonialsSection || DEFAULT_TESTIMONIALS_SECTION;
  const engagementBenefits = content.engagementBenefits || DEFAULT_ENGAGEMENT_BENEFITS;
  const latestInsights = content.latestInsights || DEFAULT_LATEST_INSIGHTS;
  const faqIntro = content.faqIntro || DEFAULT_FAQ_INTRO;
  const clients = content.clients || [];
  const meta = content.meta;
  const messages = content.messages || [];

  const activeEntry = getAdminNavEntry(activeTab);
  const activeGroupLabel = ADMIN_GROUPS.find((g) => g.id === activeEntry.group)?.label ?? "Console";

  const showToast = (msg: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMessage(msg);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 3000);
  };

  const handleReset = () => {
    requestDelete(
      "Reset Website Baseline",
      "Reset all website content back to default values? An automatic safety backup snapshot will be created before resetting.",
      () => {
        resetDefaults();
        showToast("All website pages restored to default baseline. Safety backup created.");
      },
      "Reset Baseline"
    );
  };

  const handleUpdateDepthCarousel = (updates: Partial<DepthCarouselConfig>) => {
    updateDepthCarousel(updates);
    showToast("DepthCarousel setting updated.");
  };

  const handleResetDepthCarousel = () => {
    updateDepthCarousel(DEFAULT_DEPTH_CAROUSEL);
    showToast("DepthCarousel restored to default presets.");
  };

  const handleUpdateScrollStack = (updates: Partial<ScrollStackConfig>) => {
    updateScrollStack(updates);
    showToast("ScrollStack setting updated.");
  };

  const handleResetScrollStack = () => {
    updateScrollStack(DEFAULT_SCROLL_STACK);
    showToast("ScrollStack restored to default settings.");
  };

  const handleUpdateDriftWall = (updates: Partial<DriftWallConfig>) => {
    updateDriftWall(updates);
    showToast("DriftWall setting updated.");
  };

  const handleResetDriftWall = () => {
    updateDriftWall(DEFAULT_DRIFT_WALL);
    showToast("DriftWall restored to default settings.");
  };

  const handleUpdateNavbar = (updates: Partial<NavbarConfig>) => {
    updateNavbar(updates);
    showToast("Navbar setting updated.");
  };

  const handleResetNavbar = () => {
    updateNavbar(DEFAULT_NAVBAR);
    showToast("Navbar restored to default settings.");
  };

  const handleUpdateClientsSection = (updates: Partial<ClientsMarqueeConfig>) => {
    updateClientsSection(updates);
    showToast("Marquee setting updated.");
  };

  const handleResetClientsSection = () => {
    updateClientsSection(DEFAULT_CLIENTS_SECTION);
    showToast("Marquee settings restored to defaults.");
  };

  const handleUpdateFooter = (updates: Partial<FooterConfig>) => {
    updateFooter(updates);
    showToast("Footer setting updated.");
  };

  const handleResetFooter = () => {
    updateFooter(DEFAULT_FOOTER);
    showToast("Footer settings restored to defaults.");
  };

  const handleUpdateBackToTop = (updates: Partial<BackToTopConfig>) => {
    updateBackToTop(updates);
    showToast("Back-to-top button updated.");
  };

  const handleResetBackToTop = () => {
    updateBackToTop(DEFAULT_BACK_TO_TOP);
    showToast("Back-to-top button restored to defaults.");
  };

  // Rotating phrases helpers
  const handleAddPhrase = () => {
    const newPhrases = [...hero.rotatingPhrases,"autonomous workflows"];
    updateHero({ rotatingPhrases: newPhrases });
    showToast("Rotating phrase added.");
  };

  const handleUpdatePhrase = (index: number, val: string) => {
    const newPhrases = [...hero.rotatingPhrases];
    newPhrases[index] = val;
    updateHero({ rotatingPhrases: newPhrases });
  };

  const handleRemovePhrase = (index: number) => {
    const newPhrases = hero.rotatingPhrases.filter((_, i) => i !== index);
    updateHero({ rotatingPhrases: newPhrases });
    showToast("Rotating phrase removed.");
  };

  // Services helpers
  const handleUpdateService = (id: string, updates: Partial<ServiceContent>) => {
    const updated = services.map((s) => (s.id === id ? { ...s, ...updates } : s));
    updateServices(updated);
  };

  const handleUpdateServiceCap = (serviceId: string, capIndex: number, val: string) => {
    const updated = services.map((s) => {
      if (s.id === serviceId) {
        const newCaps = [...s.capabilities];
        newCaps[capIndex] = val;
        return { ...s, capabilities: newCaps };
      }
      return s;
    });
    updateServices(updated);
  };

  const handleCreateServicePillar = () => {
    addService({
      title: "New Engineering Capability",
      description: "Enterprise system design, architecture review, and hardened delivery pipeline.",
      icon: "Code",
      capabilities: ["Architectural Specification","Production CI/CD","Automated Testing"],
      enabled: true,
    });
    showToast("New service capability pillar added.");
  };

  // Process Steps helpers
  const handleUpdateProcessStep = (id: string, updates: Partial<ProcessStepContent>) => {
    const updatedSteps = (sp.processSteps || []).map((step) =>
      step.id === id ? { ...step, ...updates } : step
    );
    updateServicesPage({ processSteps: updatedSteps });
  };

  const handleAddProcessStep = () => {
    const nextIdx = (sp.processSteps || []).length + 1;
    addProcessStep({
      step: nextIdx < 10 ? `0${nextIdx}` : `${nextIdx}`,
      title: "New Delivery Milestone",
      description: "Milestone deliverable specification and automated verification checkpoints.",
    });
    showToast("New delivery milestone added.");
  };

  const handleDeleteProcessStep = (id: string) => {
    deleteProcessStep(id);
    showToast("Delivery milestone removed.");
  };

  // Services Metrics helpers
  const handleUpdateServiceMetric = (id: string, field: "value" |"label", val: string) => {
    const current = sp.metrics && sp.metrics.length > 0 ? sp.metrics : [
      { id: "sm-1", value: "2 weeks", label: "Discovery & proof of concept" },
      { id: "sm-2", value: "Bi-weekly", label: "Production release cadence" },
      { id: "sm-3", value: "100% IP", label: "Authored in your repository" },
      { id: "sm-4", value: "Zero lock-in", label: "Standard containers & IaC" },
    ];
    const updated = current.map((m) => (m.id === id ? { ...m, [field]: val } : m));
    updateServiceMetrics(updated);
  };

  const handleAddServiceMetric = () => {
    addServiceMetric({
      value: "2 Weeks",
      label: "Sprint cadence",
    });
    showToast("New services metric added.");
  };

  const handleDeleteServiceMetric = (id: string) => {
    deleteServiceMetric(id);
    showToast("Services metric removed.");
  };

  // About Narrative & Vision/Mission helpers
  const handleAddAboutParagraph = () => {
    addAboutParagraph("New narrative section detailing our founding technical conviction and engineering methodology.");
    showToast("New manifesto paragraph added.");
  };

  const handleDeleteAboutParagraph = (index: number) => {
    deleteAboutParagraph(index);
    showToast("Manifesto paragraph removed.");
  };

  // Contact Timeline helpers
  const handleAddContactTimeline = () => {
    const nextNum = (contactPage.timeline || []).length + 1;
    addContactTimeline({
      phase: `Step ${nextNum}`,
      timeframe: "Days 5–7",
      title: "Architecture Sign-off",
      description: "Written scope, technical specification, and delivery schedule.",
      icon: "CheckCircle",
    });
    showToast("New timeline phase added.");
  };

  const handleDeleteContactTimeline = (id: string) => {
    deleteContactTimeline(id);
    showToast("Timeline phase removed.");
  };

  // Navigation Links helpers
  const handleAddNavLink = () => {
    addNavLink({ label: "New Link", href: "/new-page" });
    showToast("Navigation link slot added. Edit label and URL inline.");
  };

  const handleDeleteNavLink = (id: string) => {
    deleteNavLink(id);
    showToast("Navigation link removed.");
  };

  // Services FAQ helpers
  const handleAddServiceFaq = () => {
    const newFaq: FAQContent = {
      id: createClientItemId("faq"),
      q: "New Technical Specification Question",
      a: "Detailed architectural breakdown and compliance guarantee provided by our senior engineering leads.",
    };
    updateServicesPage({ faqs: [...(sp.faqs || []), newFaq] });
    showToast("Procurement FAQ added.");
  };

  const handleUpdateServiceFaq = (id: string, field: "q" |"a", val: string) => {
    const updatedFaqs = (sp.faqs || []).map((faq) =>
      faq.id === id ? { ...faq, [field]: val } : faq
    );
    updateServicesPage({ faqs: updatedFaqs });
  };

  const handleRemoveServiceFaq = (id: string) => {
    const updatedFaqs = (sp.faqs || []).filter((faq) => faq.id !== id);
    updateServicesPage({ faqs: updatedFaqs });
    showToast("Procurement FAQ removed.");
  };

  // Projects helpers
  const handleToggleProject = (id: string) => {
    const updated = projects.map((p) =>
      p.id === id ? { ...p, featuredOnHome: !p.featuredOnHome } : p
    );
    updateProjects(updated);
    showToast("Project visibility updated on homepage.");
  };

  const handleUpdateProject = (id: string, updates: Partial<ProjectContent>) => {
    const updated = projects.map((p) => (p.id === id ? { ...p, ...updates } : p));
    updateProjects(updated);
  };

  const handleAddProject = () => {
    const newProject: ProjectContent = {
      id: createClientItemId("proj"),
      title: "New Client Engagement",
      category: "ai",
      metrics: "In production",
      description: "Software engagement focused on reliability, clean architecture, and maintainable delivery.",
      tags: ["TypeScript","Next.js","PostgreSQL"],
      image: "/projects/regulatory-search.jpg",
      featuredOnHome: false,
    };
    updateProjects([newProject, ...projects]);
    showToast("New case study created.");
  };

  const handleDeleteProject = (id: string, title?: string) => {
    requestDelete(
                          "Delete Case Study",
      `Are you sure you want to remove "${title || "this case study"}" from portfolio? This action cannot be undone.`,
      () => {
        updateProjects(projects.filter((p) => p.id !== id));
        showToast("Case study removed.");
      }
    );
  };

  // About Values helpers
  const handleUpdateAboutValue = (id: string, field: "title" |"description", val: string) => {
    const updatedValues = (aboutPage.values || []).map((v) =>
      v.id === id ? { ...v, [field]: val } : v
    );
    updateAboutPage({ values: updatedValues });
  };

  const handleAddAboutValue = () => {
    addAboutValue({
      title: "New Core Principle",
      description: "Engineered discipline with verifiable performance metrics and institutional code standards.",
    });
    showToast("New value card added.");
  };

  // Contact FAQ helpers
  const handleAddContactFaq = () => {
    addContactFaq({
      q: "What is your typical discovery timeline? ",
      a: "Our principal architects schedule discovery sessions within 24 to 48 hours of initial intake.",
    });
    showToast("Contact FAQ added.");
  };

  // Clients helpers
  const handleAddClient = () => {
    updateClients([...clients, "New Partner"]);
    showToast("Client slot added. Edit the name inline.");
  };

  const handleUpdateClient = (idx: number, val: string) => {
    const updated = clients.map((c, i) => (i === idx ? val : c));
    updateClients(updated);
  };

  const handleRemoveClient = (idx: number) => {
    const updated = clients.filter((_, i) => i !== idx);
    updateClients(updated);
    showToast("Removed client company.");
  };

  // CTA banner highlights helpers (mirror CTABanner.tsx defaults when unset)
  const DEFAULT_CTA_HIGHLIGHTS = [
    "Code authored in your repository",
    "Direct access to senior engineers",
    "Weekly staging builds",
  ];
  const ctaHighlights =
    ctaBanner.highlights !== undefined ? ctaBanner.highlights : DEFAULT_CTA_HIGHLIGHTS;

  const handleAddCtaHighlight = () => {
    updateCtaBanner({ highlights: [...ctaHighlights, "New guarantee"] });
    showToast("CTA highlight added.");
  };

  const handleUpdateCtaHighlight = (idx: number, val: string) => {
    updateCtaBanner({
      highlights: ctaHighlights.map((item, i) => (i === idx ? val : item)),
    });
  };

  const handleRemoveCtaHighlight = (idx: number) => {
    updateCtaBanner({
      highlights: ctaHighlights.filter((_, i) => i !== idx),
    });
    showToast("CTA highlight removed.");
  };

  // Snapshot & Backup Handlers
  const handleCreateSnapshot = () => {
    const name = newSnapshotName.trim() || `Manual snapshot (${new Date().toLocaleTimeString()})`;
    createSnapshot(name);
    setNewSnapshotName("");
    showToast(`Snapshot '${name}' saved.`);
  };

  const handleRestoreSnapshot = (id: string, name?: string) => {
    requestDelete(
      "Rollback to Backup Snapshot",
      `Are you sure you want to roll back to snapshot "${name || "selected snapshot"}"? Any uncommitted changes will be replaced.`,
      () => {
        const ok = restoreSnapshot(id);
        if (ok) {
          showToast("Site content rolled back successfully.");
        } else {
          showToast("Failed to restore snapshot.");
        }
      },
      "Restore Snapshot"
    );
  };

  const handleExportJSON = () => {
    const jsonStr = exportBackupJSON();
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `factual-site-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Full site backup JSON downloaded.");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value ="";
    if (!file) return;
    const readToken = ++fileReadTokenRef.current;
    const reader = new FileReader();
    reader.onload = (event) => {
      if (fileReadTokenRef.current !== readToken) return;
      const text = (event.target?.result as string) || "";
      setModalState({ kind: "import ", jsonText: text, error: null });
    };
    reader.readAsText(file);
  };

  const handleExecuteImport = () => {
    if (modalState.kind !== "import " || !modalState.jsonText.trim()) return;
    const res = importBackupJSON(modalState.jsonText);
    if (res.success) {
      setModalState({ kind: "closed" });
      showToast("Site backup imported and activated successfully.");
    } else {
      setModalState({
        kind: "import ",
        jsonText: modalState.jsonText,
        error: res.error || "Invalid backup JSON format.",
      });
    }
  };

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const unreadMessagesCount = messages.filter((m) => !m.read).length;

  return (
    <div className="max-w-[1360px] mx-auto space-y-8 pb-20 font-sans">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl border border-slate-800 text-sm animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header */}
      <SpotlightCard className="p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">
              {activeGroupLabel}{activeEntry.order ? ` · Section ${activeEntry.order}` : ""} · {activeEntry.route}
            </p>
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-950 tracking-tight font-display">
              {activeEntry.label}
            </h1>
            <p className="text-sm text-slate-600">{activeEntry.description}</p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <Button
              href={activeEntry.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              variant="outline"
              size="sm"
              title={`Open live route ${activeEntry.liveUrl} in new tab`}
              icon={<ExternalLink className="w-3.5 h-3.5 text-slate-400" />}
            >
              Live Route
            </Button>

            <Button
              type="button"
              onClick={() => setModalState({ kind: "preview" })}
              variant="outline"
              size="sm"
              title="Preview live site on desktop, tablet, or mobile"
            >
              <Monitor className="w-3.5 h-3.5 text-slate-500" />
              <span>Device Preview</span>
            </Button>

            <Button
              type="button"
              onClick={handleExportJSON}
              variant="outline"
              size="sm"
              title="Download full JSON configuration backup"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden sm:inline">Backup</span>
            </Button>

            <Button
              type="button"
              onClick={handleReset}
              variant="outline"
              size="sm"
              title="Reset to initial default website content"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden sm:inline">Reset</span>
            </Button>
          </div>
        </div>
      </SpotlightCard>

      {saveError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm text-rose-900"
        >
          <div className="flex items-center gap-2 min-w-0">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span className="font-medium">{saveError}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {saveError.includes("Session expired") && (
              <a
                href={`/admin/login?tab=${encodeURIComponent(activeTab)}&reason=unauthenticated`}
                className="min-h-[34px] px-3 py-1 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold inline-flex items-center"
              >
                Sign in again
              </a>
            )}
            <button
              type="button"
              onClick={clearSaveError}
              className="min-h-[34px] px-2.5 py-1 rounded-lg border border-rose-200 bg-white hover:bg-rose-100 text-xs font-medium text-rose-800 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {saveStatus === "saving" && !saveError && (
        <div aria-live="polite" className="text-xs text-slate-500 px-1 -my-3">
          Saving changes...
        </div>
      )}

      {/* TAB 1: HERO & 3D WAVE CONTROLLER */}
      {activeTab === "hero" && (
        <div className="space-y-8 animate-in fade-in duration-200">
          {/* Hero Content Card */}
          <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-950">Hero Copy &amp; CTAs</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Hide the hero without deleting copy, or edit the eyebrow, rotating headline, and buttons.
                </p>
              </div>
              <button
                type="button"
                aria-pressed={hero.enabled !== false}
                onClick={() => {
                  const next = hero.enabled === false;
                  updateHero({ enabled: next });
                  showToast(`Hero section ${next ? "shown" : "hidden"}.`);
                }}
                className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer shrink-0 ${
                  hero.enabled !== false
                    ? "bg-slate-950 text-white border-slate-950"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {hero.enabled !== false ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>{hero.enabled !== false ? "Section Shown" : "Section Hidden"}</span>
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Optional Eyebrow Label
              </label>
              <input
                type="text"
                value={hero.eyebrow || ""}
                onChange={(e) => updateHero({ eyebrow: e.target.value })}
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                placeholder="Leave blank to hide eyebrow"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Main Headline Fixed Prefix
              </label>
              <input
                type="text"
                value={hero.headlinePrefix}
                onChange={(e) => updateHero({ headlinePrefix: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                placeholder="We solve"
              />
            </div>

            {/* Rotating Phrases in Loop */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-xs font-semibold text-slate-700">
                    Rotating Phrases
                  </label>
                </div>
                <button
                  type="button"
                  onClick={handleAddPhrase}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-blue-600 hover:bg-blue-50 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Phrase</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {hero.rotatingPhrases.map((phrase, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="font-mono text-xs text-slate-400 w-5">#{idx + 1}</span>
                    <input
                      type="text"
                      value={phrase}
                      onChange={(e) => handleUpdatePhrase(idx, e.target.value)}
                      className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    />
                    {hero.rotatingPhrases.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          requestDelete(
                          "Delete Rotating Phrase",
                            `Are you sure you want to remove phrase "${phrase}"?`,
                            () => handleRemovePhrase(idx)
                          )
                        }
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                        title="Delete phrase"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Hero Subtitle */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Hero Description Paragraph
              </label>
              <textarea
                rows={3}
                value={hero.subtitle}
                onChange={(e) => updateHero({ subtitle: e.target.value })}
                className="w-full p-3.5 rounded-xl border border-slate-200 text-sm text-slate-900 leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              />
            </div>

            {/* CTA Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              <div className="space-y-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-xs font-semibold text-slate-900">Primary CTA Button</span>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={hero.primaryCtaText}
                    onChange={(e) => updateHero({ primaryCtaText: e.target.value })}
                    placeholder="Button Label"
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm bg-white"
                  />
                  <input
                    type="text"
                    value={hero.primaryCtaLink}
                    onChange={(e) => updateHero({ primaryCtaLink: e.target.value })}
                    placeholder="Target Link (e.g. /contact)"
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm bg-white"
                  />
                </div>
              </div>

              <div className="space-y-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-xs font-semibold text-slate-900">Secondary CTA Button</span>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={hero.secondaryCtaText}
                    onChange={(e) => updateHero({ secondaryCtaText: e.target.value })}
                    placeholder="Button Label"
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm bg-white"
                  />
                  <input
                    type="text"
                    value={hero.secondaryCtaLink}
                    onChange={(e) => updateHero({ secondaryCtaLink: e.target.value })}
                    placeholder="Target Link (e.g. /work)"
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm bg-white"
                  />
                </div>
              </div>
            </div>
          </div>

          <HeroBgCustomizer
            hero={hero}
            onChange={updateHero}
            onReset={() => {
              updateHero(DEFAULT_HERO_BG);
              showToast("Hero background reset to defaults.");
            }}
          />
        </div>
      )}

      {/* HOMEPAGE 02: PARTNER MARQUEE */}
      {activeTab === "home_marquee" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Client Ticker Settings & Logos */}
          <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-950">
                  Partner Marquee ({clients.length})
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Show or hide the ticker, tune speed and spacing, and edit partner names inline.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  aria-pressed={clientsSection.enabled}
                  onClick={() =>
                    handleUpdateClientsSection({ enabled: !clientsSection.enabled })
                  }
                  className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    clientsSection.enabled
                      ? "bg-slate-950 text-white border-slate-950"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {clientsSection.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{clientsSection.enabled ? "Section Shown" : "Section Hidden"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetClientsSection}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
                <button
                  type="button"
                  onClick={handleAddClient}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-blue-600 hover:bg-blue-50 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Company</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                  <label htmlFor="marquee-speed">Scroll Speed (s)</label>
                  <span className="font-mono text-slate-500">{clientsSection.speed}s</span>
                </div>
                <input
                  id="marquee-speed"
                  type="range"
                  min={10}
                  max={120}
                  step={2}
                  value={clientsSection.speed}
                  onChange={(e) => handleUpdateClientsSection({ speed: Number(e.target.value) })}
                  className="w-full accent-slate-900"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                  <label htmlFor="marquee-hover-speed">Hover Speed (s)</label>
                  <span className="font-mono text-slate-500">{clientsSection.speedOnHover}s</span>
                </div>
                <input
                  id="marquee-hover-speed"
                  type="range"
                  min={0}
                  max={80}
                  step={2}
                  value={clientsSection.speedOnHover}
                  onChange={(e) => handleUpdateClientsSection({ speedOnHover: Number(e.target.value) })}
                  className="w-full accent-slate-900"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                  <label htmlFor="marquee-gap">Logo Gap (px)</label>
                  <span className="font-mono text-slate-500">{clientsSection.gap}px</span>
                </div>
                <input
                  id="marquee-gap"
                  type="range"
                  min={16}
                  max={96}
                  step={4}
                  value={clientsSection.gap}
                  onChange={(e) => handleUpdateClientsSection({ gap: Number(e.target.value) })}
                  className="w-full accent-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {clients.map((c, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200"
                >
                  <span className="font-mono text-xs text-slate-400 w-5 text-center shrink-0">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={c}
                    onChange={(e) => handleUpdateClient(idx, e.target.value)}
                    aria-label={`Partner company ${idx + 1}`}
                    className="flex-1 min-w-0 min-h-[34px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-medium bg-white text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      requestDelete(
                        "Remove Client Partner",
                        `Are you sure you want to remove "${c}" from the ticker logos?`,
                        () => handleRemoveClient(idx)
                      )
                    }
                    className="min-h-[34px] min-w-[34px] flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer shrink-0"
                    title="Remove"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* HOMEPAGE 03, 05, 06, 08, 12, 13, 14: INDIVIDUAL EXPERIENCE EDITORS */}
      {(activeTab === "home_manifesto" ||
        activeTab === "home_approach" ||
        activeTab === "home_workflow" ||
        activeTab === "home_work_deck" ||
        activeTab === "home_engagement" ||
        activeTab === "home_insights" ||
        activeTab === "home_faq") && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <HomeExperienceEditors
            only={
              activeTab === "home_manifesto"
                ? "manifesto"
                : activeTab === "home_approach"
                  ? "approach"
                  : activeTab === "home_workflow"
                    ? "workflow"
                    : activeTab === "home_work_deck"
                      ? "work_deck"
                      : activeTab === "home_engagement"
                        ? "engagement"
                        : activeTab === "home_insights"
                          ? "insights"
                          : ("faq" as HomeExperienceSectionKey)
            }
            manifesto={manifesto}
            onChangeManifesto={(u) => {
              updateManifesto(u);
              showToast("Manifesto section updated.");
            }}
            onResetManifesto={() => {
              updateManifesto(DEFAULT_MANIFESTO);
              showToast("Manifesto restored to default settings.");
            }}
            approach={approach}
            onChangeApproach={(u) => {
              updateApproach(u);
              showToast("Horizontal Approach section updated.");
            }}
            onResetApproach={() => {
              updateApproach(DEFAULT_APPROACH);
              showToast("Approach section restored to default settings.");
            }}
            workflowStage={workflowStage}
            onChangeWorkflowStage={(u) => {
              updateWorkflowStage(u);
              showToast("Workflow Stage updated.");
            }}
            onResetWorkflowStage={() => {
              updateWorkflowStage(DEFAULT_WORKFLOW_STAGE);
              showToast("Workflow Stage restored to default settings.");
            }}
            workSection={workSection}
            onChangeWorkSection={(u) => {
              updateWorkSection(u);
              showToast("Featured Case Studies deck updated.");
            }}
            onResetWorkSection={() => {
              updateWorkSection(DEFAULT_WORK_SECTION);
              showToast("Featured Case Studies deck restored to default settings.");
            }}
            engagementBenefits={engagementBenefits}
            onChangeEngagementBenefits={(u) => {
              updateEngagementBenefits(u);
              showToast("Engagement Benefits updated.");
            }}
            onResetEngagementBenefits={() => {
              updateEngagementBenefits(DEFAULT_ENGAGEMENT_BENEFITS);
              showToast("Engagement Benefits restored to default settings.");
            }}
            latestInsights={latestInsights}
            onChangeLatestInsights={(u) => {
              updateLatestInsights(u);
              showToast("Latest Insights setting updated.");
            }}
            onResetLatestInsights={() => {
              updateLatestInsights(DEFAULT_LATEST_INSIGHTS);
              showToast("Latest Insights restored to default settings.");
            }}
            faqIntro={faqIntro}
            onChangeFaqIntro={(u) => {
              updateFaqIntro(u);
              showToast("FAQ Intro Call Card updated.");
            }}
            onResetFaqIntro={() => {
              updateFaqIntro(DEFAULT_FAQ_INTRO);
              showToast("FAQ Intro Call Card restored to default settings.");
            }}
          />

        </div>
      )}

      {/* HOMEPAGE 04: SERVICES STACK */}
      {activeTab === "home_services" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <ScrollStackCustomizer
            config={scrollStack}
            onChange={handleUpdateScrollStack}
            onReset={handleResetScrollStack}
          />
        </div>
      )}

      {/* HOMEPAGE 07: PRODUCTS CAROUSEL */}
      {activeTab === "home_products" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <DepthCarouselCustomizer
            config={depthCarousel}
            products={content.products}
            onChange={handleUpdateDepthCarousel}
            onReset={handleResetDepthCarousel}
          />
        </div>
      )}

      {/* HOMEPAGE 09: TECH STACK WALL */}
      {activeTab === "home_tech_wall" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <DriftWallCustomizer
            config={driftWall}
            onChange={handleUpdateDriftWall}
            onReset={handleResetDriftWall}
          />
        </div>
      )}

      {/* HOMEPAGE 10: DESIGN GALLERY */}
      {activeTab === "home_design" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <DesignGalleryCustomizer
            config={designGallery}
            onChange={(u: Partial<DesignGalleryConfig>) => {
              updateDesignGallery(u);
              showToast("Latest Design Work showcase updated.");
            }}
            onReset={() => {
              updateDesignGallery(DEFAULT_DESIGN_GALLERY);
              showToast("Latest Design Work showcase restored to defaults.");
            }}
          />
        </div>
      )}

      {/* HOMEPAGE 11: TESTIMONIALS */}
      {activeTab === "home_testimonials" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">
                  Client Testimonials ({testimonials.length})
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Direct engineering feedback and quotes displayed on the public homepage.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setModalState({ kind: "add_testimonial" })}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-colors flex items-center gap-2 cursor-pointer shadow-2xs"
              >
                <Plus className="w-4 h-4" />
                <span>Add Testimonial</span>
              </button>
            </div>

            <TestimonialsSectionSettings
              config={testimonialsSection}
              onChange={(u) => {
                updateTestimonialsSection(u);
                showToast("Testimonials carousel setting updated.");
              }}
              onReset={() => {
                updateTestimonialsSection(DEFAULT_TESTIMONIALS_SECTION);
                showToast("Testimonials carousel restored to defaults.");
              }}
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.map((t, idx) => (
                <div
                  key={t.id || idx}
                  className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-600 font-semibold">
                        {t.author || "Client Quote"}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          requestDelete(
                          "Delete Testimonial",
                            `Are you sure you want to remove the testimonial from "${t.author}"?`,
                            () => {
                              deleteTestimonial(t.id);
                              showToast("Testimonial removed");
                            }
                          )
                        }
                        className="text-slate-400 hover:text-rose-600 p-1 transition-colors cursor-pointer"
                        title="Delete Testimonial"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500">Quote</label>
                      <textarea
                        rows={3}
                        value={t.quote}
                        onChange={(e) => {
                          const updated = [...testimonials];
                          updated[idx] = { ...t, quote: e.target.value };
                          updateTestimonials(updated);
                        }}
                        className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-white leading-relaxed resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-500">Author</label>
                        <input
                          type="text"
                          value={t.author}
                          onChange={(e) => {
                            const updated = [...testimonials];
                            updated[idx] = { ...t, author: e.target.value };
                            updateTestimonials(updated);
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-900 bg-white font-medium"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-500">Company</label>
                        <input
                          type="text"
                          value={t.company}
                          onChange={(e) => {
                            const updated = [...testimonials];
                            updated[idx] = { ...t, company: e.target.value };
                            updateTestimonials(updated);
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-900 bg-white"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500">Role / Title</label>
                      <input
                        type="text"
                        value={t.role}
                        onChange={(e) => {
                          const updated = [...testimonials];
                          updated[idx] = { ...t, role: e.target.value };
                          updateTestimonials(updated);
                        }}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500">Portrait URL</label>
                      <input
                        type="text"
                        value={t.avatar || ""}
                        placeholder="/avatars/hannah-morales.jpg"
                        onChange={(e) => {
                          const updated = [...testimonials];
                          updated[idx] = { ...t, avatar: e.target.value };
                          updateTestimonials(updated);
                        }}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono text-slate-700 bg-white"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-500">Rating (1-5)</label>
                        <input
                          type="number"
                          min={1}
                          max={5}
                          value={t.rating ?? 5}
                          onChange={(e) => {
                            const updated = [...testimonials];
                            updated[idx] = { ...t, rating: Math.min(5, Math.max(1, Number(e.target.value) || 5)) };
                            updateTestimonials(updated);
                          }}
                          className="w-full px-2 py-1.5 rounded-lg border border-slate-200 text-xs bg-white font-semibold"
                        />
                      </div>
                      <div className="col-span-2 space-y-1">
                        <label className="text-xs font-semibold text-slate-500">KPI 1 Value / Label</label>
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            value={t.metricOneValue || ""}
                            placeholder="Weekly"
                            onChange={(e) => {
                              const updated = [...testimonials];
                              updated[idx] = { ...t, metricOneValue: e.target.value };
                              updateTestimonials(updated);
                            }}
                            className="w-20 px-2 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold bg-white"
                          />
                          <input
                            type="text"
                            value={t.metricOneLabel || ""}
                            placeholder="Staging releases"
                            onChange={(e) => {
                              const updated = [...testimonials];
                              updated[idx] = { ...t, metricOneLabel: e.target.value };
                              updateTestimonials(updated);
                            }}
                            className="flex-1 px-2 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500">KPI 2 Value / Label</label>
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={t.metricTwoValue || ""}
                          placeholder="100%"
                          onChange={(e) => {
                            const updated = [...testimonials];
                            updated[idx] = { ...t, metricTwoValue: e.target.value };
                            updateTestimonials(updated);
                          }}
                          className="w-24 px-2 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold bg-white"
                        />
                        <input
                          type="text"
                          value={t.metricTwoLabel || ""}
                          placeholder="Settlement SLA"
                          onChange={(e) => {
                            const updated = [...testimonials];
                            updated[idx] = { ...t, metricTwoLabel: e.target.value };
                            updateTestimonials(updated);
                          }}
                          className="flex-1 px-2 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* HOMEPAGE 15: BOTTOM CTA BANNER */}
      {activeTab === "home_cta" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-950">Global CTA Banner</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Hide or edit the closing call-to-action banner, buttons, and check-item highlights.
                </p>
              </div>
              <button
                type="button"
                aria-pressed={ctaBanner.enabled !== false}
                onClick={() => {
                  const next = ctaBanner.enabled === false;
                  updateCtaBanner({ enabled: next });
                  showToast(`CTA banner ${next ? "shown" : "hidden"}.`);
                }}
                className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer shrink-0 ${
                  ctaBanner.enabled !== false
                    ? "bg-slate-950 text-white border-slate-950"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {ctaBanner.enabled !== false ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>{ctaBanner.enabled !== false ? "Banner Shown" : "Banner Hidden"}</span>
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Headline Title</label>
                <input
                  type="text"
                  value={ctaBanner.title}
                  onChange={(e) => updateCtaBanner({ title: e.target.value })}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900"
                  placeholder="Discuss your upcoming software roadmap"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Description Subtitle</label>
                <textarea
                  rows={2}
                  value={ctaBanner.subtitle}
                  onChange={(e) => updateCtaBanner({ subtitle: e.target.value })}
                  className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-700 leading-relaxed resize-none"
                  placeholder="Partner with Factual Technologies to build resilient software..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div className="space-y-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-xs font-semibold text-slate-900 block">Primary Action Button</span>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500">Text</label>
                      <input
                        type="text"
                        value={ctaBanner.buttonText}
                        onChange={(e) => updateCtaBanner({ buttonText: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-900"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500">Link URL</label>
                      <input
                        type="text"
                        value={ctaBanner.buttonHref}
                        onChange={(e) => updateCtaBanner({ buttonHref: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-900 font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-xs font-semibold text-slate-900 block">Secondary Action Button</span>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500">Text</label>
                      <input
                        type="text"
                        value={ctaBanner.secondaryCtaText}
                        onChange={(e) => updateCtaBanner({ secondaryCtaText: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-900"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500">Link URL</label>
                      <input
                        type="text"
                        value={ctaBanner.secondaryCtaHref}
                        onChange={(e) => updateCtaBanner({ secondaryCtaHref: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-900 font-mono"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold text-slate-900 block">
                      Banner Check-Item Highlights ({ctaHighlights.length})
                    </span>
                    <span className="text-xs text-slate-500">
                      Short trust lines shown beneath the CTA banner subtitle.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddCtaHighlight}
                    className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-blue-600 hover:bg-blue-50 flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Highlight</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {ctaHighlights.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => handleUpdateCtaHighlight(idx, e.target.value)}
                        aria-label={`CTA highlight ${idx + 1}`}
                        className="flex-1 min-w-0 min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-900"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveCtaHighlight(idx)}
                        className="min-h-[38px] min-w-[38px] flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer shrink-0"
                        title="Remove highlight"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SERVICES PAGE CONTROLLER (/services) */}
      {activeTab === "services_page" && (
        <div className="space-y-8 animate-in fade-in duration-200">
          {/* Services Hero & SLA Header */}
          <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-6">
            <div className="border-b border-slate-100 pb-5">
              <h2 className="text-lg font-semibold text-slate-950">Services Page Hero & Metrics</h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Controls the hero copy and practice facts shown on /services.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Hero Headline
              </label>
              <input
                type="text"
                value={sp.heroTitle}
                onChange={(e) => updateServicesPage({ heroTitle: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900"
                placeholder="We build websites, software, SaaS, AI tools, and cloud systems."
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Hero Subtitle Description
              </label>
              <textarea
                rows={3}
                value={sp.heroSubtitle}
                onChange={(e) => updateServicesPage({ heroSubtitle: e.target.value })}
                className="w-full p-3.5 rounded-xl border border-slate-200 text-sm text-slate-900 leading-relaxed"
              />
            </div>

            {/* Performance & SLA Metrics Strip CRUD */}
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-xs font-semibold text-slate-900">
                    Services Metrics Strip ({(sp.metrics || []).length} Metrics)
                  </h3>
                  <p className="text-xs text-slate-500">
                    The counter metrics displayed directly beneath the Services Hero.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddServiceMetric}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Metric</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {(sp.metrics && sp.metrics.length > 0
                  ? sp.metrics
                  : [
                      { id: "sm-1", value: "2 weeks", label: "Discovery & proof of concept" },
                      { id: "sm-2", value: "Bi-weekly", label: "Production release cadence" },
                      { id: "sm-3", value: "100% IP", label: "Authored in your repository" },
                      { id: "sm-4", value: "Zero lock-in", label: "Standard containers & IaC" },
                    ]
                ).map((m) => (
                  <div key={m.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2 relative group">
                    {(sp.metrics || []).length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          requestDelete(
                          "Delete Performance Metric",
                            `Are you sure you want to remove "${m.label}"?`,
                            () => handleDeleteServiceMetric(m.id)
                          )
                        }
                        className="absolute top-2.5 right-2.5 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer p-1 rounded-md"
                        title="Delete Metric"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500">Value</label>
                      <input
                        type="text"
                        value={m.value}
                        onChange={(e) => handleUpdateServiceMetric(m.id,"value", e.target.value)}
                        className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-sm font-semibold text-slate-900 bg-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500">Label</label>
                      <input
                        type="text"
                        value={m.label}
                        onChange={(e) => handleUpdateServiceMetric(m.id,"label", e.target.value)}
                        className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Core Capability Cards CRUD */}
          <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-950">Technical Capabilities ({services.length})</h2>
              </div>
              <button
                type="button"
                onClick={handleCreateServicePillar}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Capability Pillar</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {services.map((service) => (
                <div key={service.id} className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-blue-600">Pillar</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-slate-400">{service.id}</span>
                        {services.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              requestDelete(
                          "Delete Capability Pillar",
                                `Are you sure you want to remove "${service.title}"? This will remove its card from /services.`,
                                () => deleteService(service.id)
                              )
                            }
                            className="text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                            title="Delete pillar"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-600">Title</label>
                      <input
                        type="text"
                        value={service.title}
                        onChange={(e) => handleUpdateService(service.id, { title: e.target.value })}
                        className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm font-semibold text-slate-900 bg-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-600">Description</label>
                      <textarea
                        rows={3}
                        value={service.description}
                        onChange={(e) => handleUpdateService(service.id, { description: e.target.value })}
                        className="w-full p-2.5 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white leading-relaxed"
                      />
                    </div>

                    <div className="space-y-2 pt-2">
                      <label className="text-xs font-semibold text-slate-600 block">
                        Deliverable Bullets
                      </label>
                      {service.capabilities.map((cap, capIdx) => (
                        <input
                          key={capIdx}
                          type="text"
                          value={cap}
                          onChange={(e) => handleUpdateServiceCap(service.id, capIdx, e.target.value)}
                          className="w-full min-h-[36px] px-2.5 py-1 rounded-md border border-slate-200 text-xs text-slate-800 bg-white"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery Process Framework CRUD */}
          <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-950">
                  Delivery Process ({(sp.processSteps || []).length} Milestones)
                </h2>
              </div>
              <button
                type="button"
                onClick={handleAddProcessStep}
                className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Milestone</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {(sp.processSteps || []).map((step) => (
                <div key={step.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 relative group">
                  {(sp.processSteps || []).length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        requestDelete(
                          "Delete Milestone",
                          `Are you sure you want to remove milestone "${step.title}"?`,
                          () => handleDeleteProcessStep(step.id)
                        )
                      }
                      className="absolute top-3 right-3 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer p-1 rounded-md"
                      title="Delete Milestone"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-md inline-block tabular-nums">
                    Phase {step.step}
                  </span>
                  <input
                    type="text"
                    value={step.title}
                    onChange={(e) => handleUpdateProcessStep(step.id, { title: e.target.value })}
                    className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-sm font-semibold text-slate-900 bg-white"
                  />
                  <textarea
                    rows={3}
                    value={step.description}
                    onChange={(e) => handleUpdateProcessStep(step.id, { description: e.target.value })}
                    className="w-full p-2 rounded-lg border border-slate-200 text-xs text-slate-600 bg-white leading-relaxed"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Core Service Pages CRUD (/services/[slug]) */}
          <ServicePillarsEditor
            servicePillars={content.servicePillars}
            onChange={updateServicePillars}
            requestDelete={requestDelete}
            showToast={showToast}
          />

          {/* Technical Procurement FAQs Accordion */}
          <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">Technical Procurement & Architecture FAQs</h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Questions and answers displayed in the interactive accordion at the bottom of /services.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddServiceFaq}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add FAQ Item</span>
              </button>
            </div>

            <div className="space-y-4">
              {(sp.faqs || []).map((faq, idx) => (
                <div key={faq.id || idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-xs text-slate-400 font-semibold">Q#{idx + 1}</span>
                    <input
                      type="text"
                      value={faq.q}
                      onChange={(e) => handleUpdateServiceFaq(faq.id,"q", e.target.value)}
                      className="flex-1 min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm font-semibold text-slate-900 bg-white"
                      placeholder="Question"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        requestDelete(
                          "Delete Service FAQ",
                          `Are you sure you want to remove FAQ #${idx + 1}?`,
                          () => handleRemoveServiceFaq(faq.id)
                        )
                      }
                      className="text-slate-400 hover:text-rose-600 p-2 transition-colors cursor-pointer"
                      title="Delete FAQ"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={faq.a}
                    onChange={(e) => handleUpdateServiceFaq(faq.id,"a", e.target.value)}
                    className="w-full p-3 rounded-lg border border-slate-200 text-xs sm:text-sm text-slate-700 bg-white leading-relaxed"
                    placeholder="Answer"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3B: PRODUCTS PAGE CONTROLLER (/products) */}
      {activeTab === "products_page" && (
        <div className="space-y-8 animate-in fade-in duration-200">
          <ProductsEditor
            products={content.products}
            onChange={updateProducts}
            requestDelete={requestDelete}
            showToast={showToast}
          />
        </div>
      )}

      {/* TAB 4: WORK & PORTFOLIO (/work) */}
      {activeTab === "work_page" && (
        <div className="space-y-8 animate-in fade-in duration-200">
          {/* Work Hero Header */}
          <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-6">
            <div className="border-b border-slate-100 pb-5">
              <h2 className="text-lg font-semibold text-slate-950">Work Page Hero Configuration</h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Controls the main headline and introduction of the /work portfolio page.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Hero Headline
              </label>
              <input
                type="text"
                value={workPage.heroTitle}
                onChange={(e) => updateWorkPage({ heroTitle: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900"
                placeholder="Selected engineering engagements"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Hero Subtitle Description
              </label>
              <textarea
                rows={2}
                value={workPage.heroSubtitle}
                onChange={(e) => updateWorkPage({ heroSubtitle: e.target.value })}
                className="w-full p-3.5 rounded-xl border border-slate-200 text-sm text-slate-900 leading-relaxed"
              />
            </div>
          </div>

          {/* Case Studies Portfolio CMS */}
          <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">Enterprise Case Studies ({projects.length})</h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Manage individual portfolio cards, tags, impact metrics, and home visibility.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddProject}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Case Study</span>
              </button>
            </div>

            <div className="space-y-4">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4 hover:border-slate-300 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono bg-slate-200 text-slate-700 px-2 py-0.5 rounded font-semibold">
                        {project.category}
                      </span>
                      <span className="text-sm font-semibold text-slate-950">{project.title}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleToggleProject(project.id)}
                        className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                          project.featuredOnHome
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-white text-slate-500 border border-slate-200"
                        }`}
                      >
                        {project.featuredOnHome ? (
                          <>
                            <Eye className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Featured on Home</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                            <span>Hidden from Home</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteProject(project.id, project.title)}
                        className="text-slate-400 hover:text-rose-600 p-1.5 transition-colors cursor-pointer"
                        title="Delete case study"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1 sm:col-span-2">
                      <label className="text-xs font-semibold text-slate-600">Case Title</label>
                      <input
                        type="text"
                        value={project.title}
                        onChange={(e) => handleUpdateProject(project.id, { title: e.target.value })}
                        className="w-full min-h-[38px] px-3 py-1 rounded-lg border border-slate-200 text-sm font-medium bg-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-600">Category</label>
                      <select
                        value={project.category}
                        onChange={(e) =>
                          handleUpdateProject(project.id, {
                            category: e.target.value as"ai" |"web" |"cloud" |"mobile",
                          })
                        }
                        className="w-full min-h-[38px] px-3 py-1 rounded-lg border border-slate-200 text-sm bg-white cursor-pointer"
                      >
                        <option value="ai">AI</option>
                        <option value="web">Web</option>
                        <option value="cloud">Cloud</option>
                        <option value="mobile">Mobile</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-600">Metric Highlight</label>
                      <input
                        type="text"
                        value={project.metrics}
                        onChange={(e) => handleUpdateProject(project.id, { metrics: e.target.value })}
                        className="w-full min-h-[38px] px-3 py-1 rounded-lg border border-slate-200 text-sm font-semibold text-blue-700 bg-white"
                        placeholder="e.g. Regulatory archive search with citations"
                      />
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                      <label className="text-xs font-semibold text-slate-600">Tags (comma-separated)</label>
                      <input
                        type="text"
                        value={project.tags.join(",")}
                        onChange={(e) =>
                          handleUpdateProject(project.id, {
                            tags: e.target.value.split(",").map((t) => t.trim()).filter(Boolean),
                          })
                        }
                        className="w-full min-h-[38px] px-3 py-1 rounded-lg border border-slate-200 text-xs font-mono bg-white"
                        placeholder="e.g. Next.js, Python, Kubernetes"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Preview Image Path / URL</label>
                <div className="flex flex-col sm:flex-row sm:items-start gap-2">
                  <input
                    type="text"
                    value={project.image || ""}
                    onChange={(e) => handleUpdateProject(project.id, { image: e.target.value })}
                    className="flex-1 min-w-0 min-h-[38px] px-3 py-1 rounded-lg border border-slate-200 text-xs font-mono bg-white"
                    placeholder="/projects/regulatory-search.jpg"
                  />
                  <ImageUploadButton
                    onUploaded={(url) => handleUpdateProject(project.id, { image: url })}
                  />
                </div>
              </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600">Case Summary</label>
                    <textarea
                      rows={2}
                      value={project.description}
                      onChange={(e) => handleUpdateProject(project.id, { description: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white leading-relaxed"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: ABOUT PAGE (/about) */}
      {activeTab === "about_page" && (
        <div className="space-y-8 animate-in fade-in duration-200">
          {/* About Hero Header */}
          <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-6">
            <div className="border-b border-slate-100 pb-5">
              <h2 className="text-lg font-semibold text-slate-950">About Page Hero & Philosophy</h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Controls the main headline, subtitle, and founding conviction statement of /about.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Hero Headline
              </label>
              <input
                type="text"
                value={aboutPage.heroTitle}
                onChange={(e) => updateAboutPage({ heroTitle: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900"
                placeholder="Senior software engineering without agency handoffs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Hero Subtitle Description
              </label>
              <textarea
                rows={3}
                value={aboutPage.heroSubtitle}
                onChange={(e) => updateAboutPage({ heroSubtitle: e.target.value })}
                className="w-full p-3.5 rounded-xl border border-slate-200 text-sm text-slate-900 leading-relaxed"
              />
            </div>

            {/* Founding Conviction Callout */}
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
              <div>
                <span className="text-xs font-semibold text-slate-900">Founding Conviction Headline</span>
                <input
                  type="text"
                  value={aboutPage.foundingConvictionTitle}
                  onChange={(e) => updateAboutPage({ foundingConvictionTitle: e.target.value })}
                  placeholder="Blockquote Title"
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm font-semibold bg-white mt-1.5"
                />
              </div>

              {/* Manifesto Paragraphs CRUD */}
              <div className="pt-3 border-t border-slate-200/60 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-xs font-semibold text-slate-800">
                      Manifesto Narrative Paragraphs ({(aboutPage.narrativeParagraphs || []).length})
                    </label>
                    <p className="text-xs text-slate-500">
                      Editorial narrative paragraphs detailing our company philosophy on /about.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddAboutParagraph}
                    className="min-h-[34px] px-3 py-1 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Paragraph</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {(aboutPage.narrativeParagraphs || []).map((para, pIdx) => (
                    <div key={pIdx} className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2 relative group">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-semibold text-slate-400">
                          Paragraph #{pIdx + 1}
                        </span>
                        {(aboutPage.narrativeParagraphs || []).length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              requestDelete(
                          "Delete Editorial Paragraph",
                                `Are you sure you want to remove paragraph #${pIdx + 1}?`,
                                () => handleDeleteAboutParagraph(pIdx)
                              )
                            }
                            className="text-slate-400 hover:text-rose-600 transition-colors p-1 rounded cursor-pointer"
                            title="Delete Paragraph"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <textarea
                        rows={3}
                        value={para}
                        onChange={(e) => updateAboutParagraph(pIdx, e.target.value)}
                        className="w-full p-2.5 rounded-lg border border-slate-200 text-xs sm:text-sm text-slate-700 bg-slate-50/50 leading-relaxed"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Vision & Mission CRUD */}
          <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-base font-semibold text-slate-950">Vision &amp; Mission Statements</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Vision Card */}
              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
                <span className="text-xs font-semibold text-blue-700">Our Vision</span>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Vision Title</label>
                  <input
                    type="text"
                    value={aboutPage.visionMission?.visionTitle || "Our Vision"}
                    onChange={(e) => updateVisionMission({ visionTitle: e.target.value })}
                    className="w-full min-h-[38px] px-3 py-1 rounded-lg border border-slate-200 text-sm font-semibold bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Vision Body</label>
                  <textarea
                    rows={4}
                    value={aboutPage.visionMission?.visionText || ""}
                    onChange={(e) => updateVisionMission({ visionText: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white leading-relaxed"
                  />
                </div>
                <div className="space-y-2 pt-2 border-t border-slate-200/60">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-600">Checkmark Bullets</label>
                    <button
                      type="button"
                      onClick={() => {
                        const current = aboutPage.visionMission?.visionBullets || [];
                        updateVisionMission({ visionBullets: [...current,"New vision guarantee bullet"] });
                      }}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add</span>
                    </button>
                  </div>
                  {(aboutPage.visionMission?.visionBullets || []).map((bullet, bIdx) => (
                    <div key={bIdx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={bullet}
                        onChange={(e) => {
                          const updated = [...(aboutPage.visionMission?.visionBullets || [])];
                          updated[bIdx] = e.target.value;
                          updateVisionMission({ visionBullets: updated });
                        }}
                        className="flex-1 min-h-[34px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs text-slate-800 bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const updated = (aboutPage.visionMission?.visionBullets || []).filter((_, i) => i !== bIdx);
                          updateVisionMission({ visionBullets: updated });
                        }}
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                        title="Delete bullet"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Mission Card */}
              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
                <span className="text-xs font-semibold text-blue-700">Our Mission</span>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Mission Title</label>
                  <input
                    type="text"
                    value={aboutPage.visionMission?.missionTitle || "Our Mission"}
                    onChange={(e) => updateVisionMission({ missionTitle: e.target.value })}
                    className="w-full min-h-[38px] px-3 py-1 rounded-lg border border-slate-200 text-sm font-semibold bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Mission Body</label>
                  <textarea
                    rows={4}
                    value={aboutPage.visionMission?.missionText || ""}
                    onChange={(e) => updateVisionMission({ missionText: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white leading-relaxed"
                  />
                </div>
                <div className="space-y-2 pt-2 border-t border-slate-200/60">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-600">Checkmark Bullets</label>
                    <button
                      type="button"
                      onClick={() => {
                        const current = aboutPage.visionMission?.missionBullets || [];
                        updateVisionMission({ missionBullets: [...current,"New mission guarantee bullet"] });
                      }}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add</span>
                    </button>
                  </div>
                  {(aboutPage.visionMission?.missionBullets || []).map((bullet, bIdx) => (
                    <div key={bIdx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={bullet}
                        onChange={(e) => {
                          const updated = [...(aboutPage.visionMission?.missionBullets || [])];
                          updated[bIdx] = e.target.value;
                          updateVisionMission({ missionBullets: updated });
                        }}
                        className="flex-1 min-h-[34px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs text-slate-800 bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const updated = (aboutPage.visionMission?.missionBullets || []).filter((_, i) => i !== bIdx);
                          updateVisionMission({ missionBullets: updated });
                        }}
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                        title="Delete bullet"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 4 Core Value Cards CRUD */}
          <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">Core Engineering Values ({aboutPage.values?.length || 0})</h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Architectural Rigor, Production Focus, Domain Expertise, and Direct Senior Ownership.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddAboutValue}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Value Card</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(aboutPage.values || []).map((val) => (
                <div key={val.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <input
                      type="text"
                      value={val.title}
                      onChange={(e) => handleUpdateAboutValue(val.id,"title", e.target.value)}
                      className="flex-1 min-h-[38px] px-3 py-1 rounded-lg border border-slate-200 text-sm font-semibold text-slate-900 bg-white"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        requestDelete(
                          "Delete Core Value",
                          `Are you sure you want to remove value pillar "${val.title}"?`,
                          () => deleteAboutValue(val.id)
                        )
                      }
                      className="text-slate-400 hover:text-rose-600 p-2 transition-colors cursor-pointer"
                      title="Delete value card"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    value={val.description}
                    onChange={(e) => handleUpdateAboutValue(val.id,"description", e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white leading-relaxed"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 5 Engineering Leadership Profiles (E-E-A-T) */}
          <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">
                  Engineering Leadership ({aboutPage.teamMembers?.length || 0})
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Powers visible leadership bios on /about and Person Schema.org E-E-A-T entities.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const current = aboutPage.teamMembers || [];
                  updateAboutPage({
                    teamMembers: [
                      ...current,
                      {
                        id: `team-${Date.now()}`,
                        name: "Principal Engineer",
                        role: "Systems Architect",
                        bio: "Designs and delivers distributed cloud, web, and AI pipelines alongside client teams.",
                        specialties: ["System Architecture","Production Operations"],
                      },
                    ],
                  });
                }}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Leader</span>
              </button>
            </div>

            <div className="space-y-4">
              {(aboutPage.teamMembers || []).map((member, mIdx) => (
                <div key={member.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                    <input
                      type="text"
                      value={member.name}
                      onChange={(e) => {
                        const updated = [...(aboutPage.teamMembers || [])];
                        updated[mIdx] = { ...updated[mIdx], name: e.target.value };
                        updateAboutPage({ teamMembers: updated });
                      }}
                      placeholder="Full Name"
                      className="sm:col-span-5 min-h-[38px] px-3 py-1 rounded-lg border border-slate-200 text-sm font-semibold text-slate-900 bg-white"
                    />
                    <input
                      type="text"
                      value={member.role}
                      onChange={(e) => {
                        const updated = [...(aboutPage.teamMembers || [])];
                        updated[mIdx] = { ...updated[mIdx], role: e.target.value };
                        updateAboutPage({ teamMembers: updated });
                      }}
                      placeholder="Role / Title"
                      className="sm:col-span-6 min-h-[38px] px-3 py-1 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const updated = (aboutPage.teamMembers || []).filter((_, i) => i !== mIdx);
                        updateAboutPage({ teamMembers: updated });
                      }}
                      className="sm:col-span-1 text-slate-400 hover:text-rose-600 p-2 cursor-pointer"
                      title="Delete leader profile"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={member.bio}
                    onChange={(e) => {
                      const updated = [...(aboutPage.teamMembers || [])];
                      updated[mIdx] = { ...updated[mIdx], bio: e.target.value };
                      updateAboutPage({ teamMembers: updated });
                    }}
                    placeholder="Concise technical biography..."
                    className="w-full p-2.5 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="url"
                      value={member.linkedIn || ""}
                      onChange={(e) => {
                        const updated = [...(aboutPage.teamMembers || [])];
                        updated[mIdx] = { ...updated[mIdx], linkedIn: e.target.value };
                        updateAboutPage({ teamMembers: updated });
                      }}
                      placeholder="LinkedIn URL (https://linkedin.com/in/...)"
                      className="min-h-[36px] px-3 py-1 rounded-lg border border-slate-200 text-xs bg-white font-mono"
                    />
                    <input
                      type="text"
                      value={(member.specialties || []).join(",")}
                      onChange={(e) => {
                        const updated = [...(aboutPage.teamMembers || [])];
                        updated[mIdx] = {
                          ...updated[mIdx],
                          specialties: e.target.value
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        };
                        updateAboutPage({ teamMembers: updated });
                      }}
                      placeholder="Specialties (comma-separated)"
                      className="min-h-[36px] px-3 py-1 rounded-lg border border-slate-200 text-xs bg-white"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: CONTACT PAGE (/contact) */}
      {activeTab === "contact_page" && (
        <div className="space-y-8 animate-in fade-in duration-200">
          <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-6">
            <div className="border-b border-slate-100 pb-5">
              <h2 className="text-lg font-semibold text-slate-950">Contact Page & Office Details</h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Controls the intake hero, office headquarters address, telephone, email, and response time copy.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Hero Headline
              </label>
              <input
                type="text"
                value={contactPage.heroTitle}
                onChange={(e) => updateContactPage({ heroTitle: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900"
                placeholder="Tell us what you are building"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Hero Subtitle Description
              </label>
              <textarea
                rows={2}
                value={contactPage.heroSubtitle}
                onChange={(e) => updateContactPage({ heroSubtitle: e.target.value })}
                className="w-full p-3.5 rounded-xl border border-slate-200 text-sm text-slate-900 leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Headquarters Address</label>
                <input
                  type="text"
                  value={contactPage.officeAddress}
                  onChange={(e) => updateContactPage({ officeAddress: e.target.value })}
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Direct Email</label>
                <input
                  type="text"
                  value={contactPage.email}
                  onChange={(e) => updateContactPage({ email: e.target.value })}
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Direct Phone</label>
                <input
                  type="text"
                  value={contactPage.phone}
                  onChange={(e) => updateContactPage({ phone: e.target.value })}
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Typical Response Time</label>
                <input
                  type="text"
                  value={contactPage.responseTime}
                  onChange={(e) => updateContactPage({ responseTime: e.target.value })}
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm text-slate-900"
                  placeholder="Under 4 business hours"
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700">Business Operating Hours</label>
                <input
                  type="text"
                  value={contactPage.businessHours}
                  onChange={(e) => updateContactPage({ businessHours: e.target.value })}
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm text-slate-900"
                  placeholder="Monday – Friday, 8:00 AM – 6:00 PM PST"
                />
              </div>
            </div>
          </div>

          {/* Engagement Timeline Flow CRUD */}
          <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-950">
                  Engagement Process Timeline ({(contactPage.timeline || []).length} Phases)
                </h2>
              </div>
              <button
                type="button"
                onClick={handleAddContactTimeline}
                className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Timeline Step</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {(contactPage.timeline || []).map((step) => (
                <div key={step.id} className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-blue-700">
                        {step.phase} ({step.timeframe})
                      </span>
                      {(contactPage.timeline || []).length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            requestDelete(
                          "Delete Timeline Step",
                              `Are you sure you want to remove step "${step.title}"?`,
                              () => handleDeleteContactTimeline(step.id)
                            )
                          }
                          className="text-slate-400 hover:text-rose-600 transition-colors p-1 cursor-pointer"
                          title="Delete step"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-600">Phase Tag</label>
                        <input
                          type="text"
                          value={step.phase}
                          onChange={(e) => updateContactTimeline(step.id, { phase: e.target.value })}
                          className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-slate-900 bg-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-600">Timeframe</label>
                        <input
                          type="text"
                          value={step.timeframe}
                          onChange={(e) => updateContactTimeline(step.id, { timeframe: e.target.value })}
                          className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-600">Step Title</label>
                      <input
                        type="text"
                        value={step.title}
                        onChange={(e) => updateContactTimeline(step.id, { title: e.target.value })}
                        className="w-full min-h-[38px] px-3 py-1 rounded-lg border border-slate-200 text-sm font-semibold text-slate-900 bg-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-600">Description</label>
                      <textarea
                        rows={3}
                        value={step.description}
                        onChange={(e) => updateContactTimeline(step.id, { description: e.target.value })}
                        className="w-full p-2.5 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white leading-relaxed"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Contact FAQs CRUD */}
          <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">
                  Contact & Intake FAQs ({(contactPage.faqs || []).length})
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Frequently asked questions displayed on the /contact intake portal.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddContactFaq}
                className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Contact FAQ</span>
              </button>
            </div>

            <div className="space-y-4">
              {(contactPage.faqs || []).map((faq) => (
                <div key={faq.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <input
                      type="text"
                      value={faq.q}
                      onChange={(e) => {
                        const updated = (contactPage.faqs || []).map((f) =>
                          f.id === faq.id ? { ...f, q: e.target.value } : f
                        );
                        updateContactPage({ faqs: updated });
                      }}
                      className="flex-1 min-h-[38px] px-3 py-1 rounded-lg border border-slate-200 text-sm font-semibold text-slate-900 bg-white"
                      placeholder="Question"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        requestDelete(
                          "Delete FAQ",
"Are you sure you want to remove this FAQ item? ",
                          () => deleteContactFaq(faq.id)
                        )
                      }
                      className="text-slate-400 hover:text-rose-600 transition-colors p-2 cursor-pointer"
                      title="Delete FAQ"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={faq.a}
                    onChange={(e) => {
                      const updated = (contactPage.faqs || []).map((f) =>
                        f.id === faq.id ? { ...f, a: e.target.value } : f
                      );
                      updateContactPage({ faqs: updated });
                    }}
                    className="w-full p-2.5 rounded-lg border border-slate-200 text-xs sm:text-sm text-slate-700 bg-white leading-relaxed"
                    placeholder="Answer"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SITE-WIDE: NAVBAR, ROUTES & ANNOUNCEMENT */}
      {activeTab === "global_navbar" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <NavbarCustomizer
            config={navbar}
            onChange={handleUpdateNavbar}
            onReset={handleResetNavbar}
            meta={meta}
            onChangeMeta={updateMeta}
          />

          {/* Main Navigation Menu Links CRUD */}
          <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-950">
                  Navbar Routes ({(meta.navLinks || []).length} Links)
                </h2>
              </div>
              <button
                type="button"
                onClick={handleAddNavLink}
                className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Nav Link</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {(meta.navLinks || []).map((link) => (
                <div key={link.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2 relative group">
                  {(meta.navLinks || []).length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        requestDelete(
                          "Delete Navigation Link",
                          `Are you sure you want to remove "${link.label}" from navigation?`,
                          () => handleDeleteNavLink(link.id)
                        )
                      }
                      className="absolute top-2.5 right-2.5 text-slate-400 hover:text-rose-600 transition-colors p-1 rounded cursor-pointer"
                      title="Delete link"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500">Label</label>
                    <input
                      type="text"
                      value={link.label}
                      onChange={(e) => updateNavLink(link.id, { label: e.target.value })}
                      className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-sm font-semibold text-slate-900 bg-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500">Target URL</label>
                    <input
                      type="text"
                      value={link.href}
                      onChange={(e) => updateNavLink(link.id, { href: e.target.value })}
                      className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-mono text-slate-700 bg-white"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SITE-WIDE: FOOTER & SOCIALS */}
      {activeTab === "global_footer" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <FooterCustomizer
            footer={footerCfg}
            backToTop={backToTopCfg}
            onChangeFooter={handleUpdateFooter}
            onResetFooter={handleResetFooter}
            onChangeBackToTop={handleUpdateBackToTop}
            onResetBackToTop={handleResetBackToTop}
          />

          <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-6">
            <div className="border-b border-slate-100 pb-5">
              <h2 className="text-lg font-semibold text-slate-950">Footer Notice & Social Media Profiles</h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Controls copyright line, brand description, and social media profile destinations.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700">Copyright Notice</label>
                <input
                  type="text"
                  value={meta.copyright}
                  onChange={(e) => updateMeta({ copyright: e.target.value })}
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm text-slate-900"
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700">Footer Description</label>
                <textarea
                  rows={2}
                  value={meta.description}
                  onChange={(e) => updateMeta({ description: e.target.value })}
                  className="w-full p-2.5 rounded-lg border border-slate-200 text-sm text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">LinkedIn URL</label>
                <input
                  type="text"
                  value={meta.socialLinkedIn}
                  onChange={(e) => updateMeta({ socialLinkedIn: e.target.value })}
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Twitter / X URL</label>
                <input
                  type="text"
                  value={meta.socialTwitter}
                  onChange={(e) => updateMeta({ socialTwitter: e.target.value })}
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">GitHub Organization</label>
                <input
                  type="text"
                  value={meta.socialGitHub}
                  onChange={(e) => updateMeta({ socialGitHub: e.target.value })}
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm text-slate-900"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LEGAL, PRIVACY & INDIA DPDP COMPLIANCE */}
      {activeTab === "legal_compliance" && <LegalComplianceEditor onNotify={showToast} />}

      {/* TAB 8: INBOUND INQUIRIES INBOX */}
      {activeTab === "messages" && (
        <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-6 animate-in fade-in duration-200">
          <div className="border-b border-slate-100 pb-5">
            <h2 className="text-lg font-semibold text-slate-950">Inbound Contact Submissions ({messages.length})</h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Live prospective inquiries submitted through the /contact intake form.
            </p>
          </div>

          {messages.length === 0 ? (
            <div className="py-16 text-center text-slate-500 text-sm space-y-2">
              <Mail className="w-8 h-8 mx-auto text-slate-300" />
              <p>No inbound contact submissions recorded yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-5 rounded-xl border transition-all ${
                    msg.read
                      ? "bg-slate-50/60 border-slate-200"
                      : "bg-blue-50/30 border-blue-200/80 shadow-xs"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      {!msg.read && (
                        <span className="text-xs font-semibold text-blue-700 bg-blue-100 px-2 py-0.5 rounded">
                          Unread
                        </span>
                      )}
                      <span className="font-semibold text-slate-950 text-base">{msg.name}</span>
                      {msg.company && (
                        <span className="text-xs text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded-md font-medium">
                          {msg.company}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-400 font-mono">
                      {new Date(msg.createdAt).toLocaleString()}
                    </span>
                  </div>

                  <div className="text-xs text-blue-600 mb-3 font-medium">
                    <a href={`mailto:${msg.email}`} className="hover:underline">
                      {msg.email}
                    </a>
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed bg-white p-3.5 rounded-xl border border-slate-200">
                    {msg.message}
                  </p>

                  <div className="mt-4 flex items-center justify-end gap-3">
                    {!msg.read && (
                      <button
                        type="button"
                        onClick={() => {
                          markMessageRead(msg.id);
                          showToast("Marked message as read.");
                        }}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                      >
                        Mark as read
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        requestDelete(
                          "Delete Inbound Message",
                          `Are you sure you want to delete the message from "${msg.name}"?`,
                          () => {
                            deleteMessage(msg.id);
                            showToast("Message removed from inbox.");
                          }
                        )
                      }
                      className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 9: SNAPSHOTS & DISASTER RECOVERY */}
      {activeTab === "backup_restore" && (
        <div className="space-y-8 animate-in fade-in duration-200">
          {/* Create Manual Snapshot Card */}
          <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-6">
            <div className="border-b border-slate-100 pb-5">
              <h2 className="text-lg font-semibold text-slate-950">Site Version History & Snapshots</h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Create point-in-time state snapshots or rollback to any previous version across all website sections.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <input
                type="text"
                value={newSnapshotName}
                onChange={(e) => setNewSnapshotName(e.target.value)}
                placeholder="Optional label (leave blank to auto-name with time)"
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 bg-white"
              />
              <button
                type="button"
                onClick={handleCreateSnapshot}
                className="w-full sm:w-auto min-h-[44px] px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Save New Snapshot</span>
              </button>
            </div>

            {/* Snapshots Timeline List */}
            <div className="space-y-3 pt-2">
              <span className="text-xs font-semibold text-slate-700 block">
                Saved Revisions ({snapshots.length})
              </span>

              {snapshots.length === 0 ? (
                <div className="p-8 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500">
                  No snapshots recorded yet. Create one above to preserve your current website state.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {snapshots.map((snap) => {
                    const isPending = snap.id.startsWith("snap-pending-");
                    return (
                    <div
                      key={snap.id}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:border-slate-300 transition-colors"
                    >
                      <div>
                        <div>
                          <h4 className="text-sm font-semibold text-slate-950">{snap.name}</h4>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5 font-mono">
                          {isPending
                            ? "Saving snapshot..."
                            : `Saved by ${snap.author} on ${new Date(snap.timestamp).toLocaleString()}`}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleRestoreSnapshot(snap.id, snap.name)}
                          className="min-h-[36px] px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>{isPending ? "Saving..." : "Rollback To This"}</span>
                        </button>

                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() =>
                            requestDelete(
                              "Delete Backup Snapshot",
                              `Are you sure you want to permanently delete snapshot "${snap.name}"?`,
                              () => deleteSnapshot(snap.id)
                            )
                          }
                          className="text-slate-400 hover:text-rose-600 disabled:opacity-40 disabled:cursor-not-allowed p-2 transition-colors cursor-pointer"
                          title="Delete snapshot"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Backup & Restore Tools Card */}
          <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-6">
            <div className="border-b border-slate-100 pb-5">
              <h2 className="text-lg font-semibold text-slate-950">JSON Backup & Restore Utilities</h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Download your entire website content as a validated JSON file, or restore from an existing backup archive.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center gap-2.5 text-slate-950 font-semibold text-sm">
                  <Download className="w-4 h-4 text-blue-600" />
                  <span>Download Backup JSON</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Exports complete site state including hero settings, services, projects, FAQs, and layout metadata.
                </p>
                <button
                  type="button"
                  onClick={handleExportJSON}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export JSON Archive</span>
                </button>
              </div>

              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center gap-2.5 text-slate-950 font-semibold text-sm">
                  <Upload className="w-4 h-4 text-emerald-600" />
                  <span>Restore from JSON File</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Upload an existing backup archive. Pre-import automatic safety backup will be created before applying.
                </p>
                <input
                  type="file"
                  accept=".json,application/json"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-semibold transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Backup JSON</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DEVICE PREVIEW EMULATOR MODAL */}
      {showPreviewModal && (() => {
        const previewSrc = activeEntry.liveUrl.startsWith("/") ? activeEntry.liveUrl : "/";
        return (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex flex-col p-4 sm:p-6 animate-in fade-in duration-150">
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xl flex-1 flex flex-col overflow-hidden">
            {/* Modal Top Bar */}
            <div className="h-14 px-6 border-b border-slate-200 flex items-center justify-between gap-4 bg-slate-50">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-900">
                  Viewport Emulator
                </span>
                <span className="text-xs text-slate-500 font-mono hidden sm:inline">
                  ({previewSrc})
                </span>
              </div>

              {/* Device Mode Switcher */}
              <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => setPreviewDevice("desktop")}
                  className={`min-h-[32px] px-3 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                    previewDevice === "desktop"
                      ? "bg-slate-900 text-white font-semibold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Desktop</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPreviewDevice("tablet")}
                  className={`min-h-[32px] px-3 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                    previewDevice === "tablet"
                      ? "bg-slate-900 text-white font-semibold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Tablet className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Tablet</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPreviewDevice("mobile")}
                  className={`min-h-[32px] px-3 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                    previewDevice === "mobile"
                      ? "bg-slate-900 text-white font-semibold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Mobile</span>
                </button>
              </div>

              {/* Close Button */}
              <button
                type="button"
                onClick={closeAllModals}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-950 hover:bg-slate-200 transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Iframe Stage */}
            <div className="flex-1 bg-slate-100 flex items-center justify-center p-4 overflow-auto">
              <div
                className={`bg-white rounded-xl shadow-xl border border-slate-300 transition-all duration-300 overflow-hidden shrink-0 max-w-full ${
                  previewDevice === "desktop"
                    ? "w-full h-full max-w-6xl"
                    : previewDevice === "tablet"
                    ? "w-[768px] h-[920px] max-h-full"
                    : "w-[375px] h-[780px] max-h-full"
                }`}
              >
                <iframe
                  src={previewSrc}
                  title="Factual Technologies Live Website Preview"
                  className="w-full h-full border-0"
                />
              </div>
            </div>
          </div>
        </div>
        );
      })()}

      {/* IMPORT CONFIRMATION MODAL */}
      {modalState.kind === "import " && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl bg-white border border-slate-200 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-950 font-semibold text-base">
                <Upload className="w-5 h-5 text-blue-600" />
                <span>Confirm Backup Import</span>
              </div>
              <button
                type="button"
                onClick={closeAllModals}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Review the backup content below. An automatic safety snapshot will be created before applying this configuration.
            </p>

            {modalState.error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{modalState.error}</span>
              </div>
            )}

            <textarea
              rows={8}
              value={modalState.jsonText}
              onChange={(e) =>
                setModalState({ kind: "import ", jsonText: e.target.value, error: null })
              }
              className="w-full p-3 font-mono text-xs rounded-xl border border-slate-200 bg-slate-50 text-slate-800 leading-relaxed"
            />

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={closeAllModals}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecuteImport}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs cursor-pointer"
              >
                Apply Backup to Live Site
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Testimonial Modal */}
      {showAddTestimonialModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl bg-white border border-slate-200 p-6 space-y-5 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-semibold text-slate-950 text-base">
                Add Client Testimonial
              </h3>
              <button
                type="button"
                onClick={closeAllModals}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newTestimonialData.author.trim() || !newTestimonialData.quote.trim()) {
                  showToast("Please provide both author and quote.");
                  return;
                }
                addTestimonial({
                  author: newTestimonialData.author.trim(),
                  quote: newTestimonialData.quote.trim(),
                  role: newTestimonialData.role.trim() || "Technology Executive",
                  company: newTestimonialData.company.trim() || "Enterprise Client",
                  avatar: newTestimonialData.avatar.trim() || undefined,
                  rating: Math.min(5, Math.max(1, Number(newTestimonialData.rating) || 5)),
                  metricOneValue: newTestimonialData.metricOneValue.trim() || undefined,
                  metricOneLabel: newTestimonialData.metricOneLabel.trim() || undefined,
                  metricTwoValue: newTestimonialData.metricTwoValue.trim() || undefined,
                  metricTwoLabel: newTestimonialData.metricTwoLabel.trim() || undefined,
                });
                setNewTestimonialData({
                  quote: "",
                  author: "",
                  role: "",
                  company: "",
                  avatar: "",
                  rating: 5,
                  metricOneValue: "",
                  metricOneLabel: "",
                  metricTwoValue: "",
                  metricTwoLabel: "",
                });
                closeAllModals();
                showToast("Testimonial recorded and published to homepage");
              }}
              className="space-y-4"
            >
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Client Quote</label>
                <textarea
                  rows={3}
                  required
                  value={newTestimonialData.quote}
                  onChange={(e) => setNewTestimonialData({ ...newTestimonialData, quote: e.target.value })}
                  placeholder="&ldquo;Factual transformed our core infrastructure with exceptional engineering discipline...&rdquo;"
                  className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-900 bg-slate-50 focus:bg-white resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Author Name</label>
                  <input
                    type="text"
                    required
                    value={newTestimonialData.author}
                    onChange={(e) => setNewTestimonialData({ ...newTestimonialData, author: e.target.value })}
                    placeholder="Sarah Lindqvist"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-slate-50 focus:bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Company</label>
                  <input
                    type="text"
                    value={newTestimonialData.company}
                    onChange={(e) => setNewTestimonialData({ ...newTestimonialData, company: e.target.value })}
                    placeholder="FinScale Technologies"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-slate-50 focus:bg-white"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Role / Title</label>
                <input
                  type="text"
                  value={newTestimonialData.role}
                  onChange={(e) => setNewTestimonialData({ ...newTestimonialData, role: e.target.value })}
                  placeholder="Chief Technology Officer"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-slate-50 focus:bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Portrait URL (optional)</label>
                <input
                  type="text"
                  value={newTestimonialData.avatar}
                  onChange={(e) => setNewTestimonialData({ ...newTestimonialData, avatar: e.target.value })}
                  placeholder="/avatars/hannah-morales.jpg"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono text-slate-900 bg-slate-50 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">KPI 1 (e.g. 42%)</label>
                  <input
                    type="text"
                    value={newTestimonialData.metricOneValue}
                    onChange={(e) => setNewTestimonialData({ ...newTestimonialData, metricOneValue: e.target.value })}
                    placeholder="42%"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-900 bg-slate-50 focus:bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">KPI 1 Label</label>
                  <input
                    type="text"
                    value={newTestimonialData.metricOneLabel}
                    onChange={(e) => setNewTestimonialData({ ...newTestimonialData, metricOneLabel: e.target.value })}
                    placeholder="Faster checkout speed"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-slate-50 focus:bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">KPI 2 (optional)</label>
                  <input
                    type="text"
                    value={newTestimonialData.metricTwoValue}
                    onChange={(e) => setNewTestimonialData({ ...newTestimonialData, metricTwoValue: e.target.value })}
                    placeholder="99.9%"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-900 bg-slate-50 focus:bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">KPI 2 Label</label>
                  <input
                    type="text"
                    value={newTestimonialData.metricTwoLabel}
                    onChange={(e) => setNewTestimonialData({ ...newTestimonialData, metricTwoLabel: e.target.value })}
                    placeholder="Staging uptime"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-slate-50 focus:bg-white"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={closeAllModals}
                  className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs cursor-pointer"
                >
                  Save & Publish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Universal Delete Confirmation Modal */}
      {deleteConfirm && deleteConfirm.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-xl bg-white border border-slate-200 p-6 space-y-4 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 border border-rose-100">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-semibold text-slate-950 text-base">{deleteConfirm.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{deleteConfirm.description}</p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={closeAllModals}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={deleteConfirm.onConfirm}
                className={`min-h-[40px] px-5 py-2 rounded-xl text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors cursor-pointer ${
                  deleteConfirm.confirmLabel && !/delete/i.test(deleteConfirm.confirmLabel)
                    ? "bg-blue-600 hover:bg-blue-700 active:bg-blue-800"
                    : "bg-rose-600 hover:bg-rose-700 active:bg-rose-800"
                }`}
              >
                {deleteConfirm.confirmLabel || "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
