"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { FullSiteContent } from "@/lib/site-defaults";

const InitialSiteContent = createContext<FullSiteContent | null>(null);

export function SiteContentProvider({
  content = null,
  children,
}: {
  content?: FullSiteContent | null;
  children?: ReactNode;
}) {
  return <InitialSiteContent.Provider value={content}>{children}</InitialSiteContent.Provider>;
}

export function useInitialSiteContent(): FullSiteContent | null {
  return useContext(InitialSiteContent);
}
