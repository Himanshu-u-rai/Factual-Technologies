import "server-only";

import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { loadMergedSiteContent } from "@/lib/server/content";
import { DEFAULT_SITE_CONTENT, type FullSiteContent } from "@/lib/site-defaults";

export const PUBLIC_SITE_CONTENT_CACHE_TAG = "public-site-content";

async function fetchSanitizedPublicContent(): Promise<{
  content: FullSiteContent;
  fromDb: boolean;
}> {
  try {
    const content = await loadMergedSiteContent({
      includeUnpublishedProjects: false,
      includeMessages: false,
    });
    return { content: { ...content, messages: [] }, fromDb: true };
  } catch {
    return { content: DEFAULT_SITE_CONTENT, fromDb: false };
  }
}

/** Public CMS state only: never include inquiries or unpublished projects in client props. */
export async function loadPublicSiteContent(): Promise<FullSiteContent> {
  const { content } = await fetchSanitizedPublicContent();
  return content;
}

async function getCachedPublicSiteContent(): Promise<FullSiteContent> {
  "use cache";
  cacheTag(PUBLIC_SITE_CONTENT_CACHE_TAG);

  const { content, fromDb } = await fetchSanitizedPublicContent();
  if (!fromDb) {
    cacheLife({
      stale: 30,
      revalidate: 5,
      expire: 300,
    });
    return DEFAULT_SITE_CONTENT;
  }

  cacheLife({
    stale: 60,
    revalidate: 15,
    expire: 600,
  });
  return content;
}

/**
 * Public CMS loader for SSR and Suspense boundaries.
 * Defers to request time via connection() when DATABASE_URL is absent (Docker build time)
 * so fallback defaults are never cached into build artifacts, and caches sanitized DB reads
 * across requests in production while deduplicating within a render via React.cache.
 */
export const getPublicSiteContent = cache(async (): Promise<FullSiteContent> => {
  if (!process.env.DATABASE_URL) {
    await connection();
    return DEFAULT_SITE_CONTENT;
  }
  return getCachedPublicSiteContent();
});
