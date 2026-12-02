import "server-only";

import { cache } from "react";
import { connection } from "next/server";
import { loadMergedSiteContent } from "@/lib/server/content";
import { DEFAULT_SITE_CONTENT, type FullSiteContent } from "@/lib/site-defaults";

/** Public CMS state only: never include inquiries or unpublished projects in client props. */
export async function loadPublicSiteContent(): Promise<FullSiteContent> {
  try {
    const content = await loadMergedSiteContent({
      includeUnpublishedProjects: false,
      includeMessages: false,
    });
    return { ...content, messages: [] };
  } catch {
    return DEFAULT_SITE_CONTENT;
  }
}

/** Deduplicate layout/page/schema reads within a request, without sharing CMS state across users. */
export const getPublicSiteContent = cache(async (): Promise<FullSiteContent> => {
  await connection();
  return loadPublicSiteContent();
});
