import type { ServiceContent } from "@/lib/site-defaults";

export type ServiceMediaKey =
  | "product"
  | "ai"
  | "cloud"
  | "website"
  | "custom"
  | "saas";

export interface ServiceMediaAsset {
  src: string;
  alt: string;
}

export const SERVICE_MEDIA_BY_KEY: Record<ServiceMediaKey, ServiceMediaAsset> = {
  product: {
    src: "/services/product-engineering.jpg",
    alt: "Monochrome dark glass application interface slabs representing digital product engineering",
  },
  ai: {
    src: "/services/ai-automation.jpg",
    alt: "Dark monochrome crystalline data-routing mesh representing enterprise AI systems and automation",
  },
  cloud: {
    src: "/services/cloud-infrastructure.jpg",
    alt: "Dark isometric compute cluster and fiber-optic topology representing cloud infrastructure and data engineering",
  },
  website: {
    src: "/services/website-development.jpg",
    alt: "Dark obsidian floating frosted glass viewport planes representing modern website development",
  },
  custom: {
    src: "/services/custom-software.jpg",
    alt: "Interlocked brushed titanium logic blocks and API channels representing custom software development",
  },
  saas: {
    src: "/services/saas-development.jpg",
    alt: "Symmetrical tiered dark glass multi-tenant compartments representing SaaS development",
  },
};

/** Resolves a service card or pillar spec to its local service artwork asset and accessible alt text. */
export function resolveServiceVisual(
  service: Pick<ServiceContent, "title"> & { icon?: string }
): ServiceMediaAsset {
  const iconKey = (service.icon || "").trim().toLowerCase();
  const titleKey = (service.title || "").trim().toLowerCase();

  if (iconKey === "website-development" || titleKey.includes("website")) {
    return SERVICE_MEDIA_BY_KEY.website;
  }
  if (
    iconKey === "custom-software-development" ||
    titleKey.includes("custom software") ||
    titleKey.includes("erp")
  ) {
    return SERVICE_MEDIA_BY_KEY.custom;
  }
  if (iconKey === "saas-development" || titleKey.includes("saas")) {
    return SERVICE_MEDIA_BY_KEY.saas;
  }
  if (
    iconKey === "brain" ||
    iconKey === "ai-systems-automation" ||
    titleKey.includes("ai") ||
    titleKey.includes("automation")
  ) {
    return SERVICE_MEDIA_BY_KEY.ai;
  }
  if (
    iconKey === "cloud" ||
    iconKey === "database" ||
    iconKey === "server" ||
    iconKey === "cloud-infrastructure-data" ||
    titleKey.includes("cloud") ||
    titleKey.includes("data") ||
    titleKey.includes("infra")
  ) {
    return SERVICE_MEDIA_BY_KEY.cloud;
  }
  return SERVICE_MEDIA_BY_KEY.product;
}
