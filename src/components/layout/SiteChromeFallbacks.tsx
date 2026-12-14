'use client';

import { usePathname } from "next/navigation";
import Logo from "@/components/ui/Logo";

/** Lightweight static Suspense fallback matching Navbar chrome without calling useSiteContent or rendering on /admin. */
export function NavbarFallback() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <header
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-50 pt-2 sm:pt-3 px-4 sm:px-6 pointer-events-none"
    >
      <div className="relative max-w-6xl mx-auto">
        <div className="rounded-full backdrop-blur-xs bg-white/80 border border-slate-200/60 px-4 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between">
          <Logo size="md" variant="light" />
          <div className="hidden md:flex items-center gap-6">
            <span className="h-4 w-12 rounded-full bg-slate-100" />
            <span className="h-4 w-14 rounded-full bg-slate-100" />
            <span className="h-4 w-10 rounded-full bg-slate-100" />
            <span className="h-4 w-12 rounded-full bg-slate-100" />
            <span className="h-4 w-14 rounded-full bg-slate-100" />
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:block h-9 w-28 rounded-full bg-slate-900/10" />
            <span className="md:hidden w-[44px] h-[44px]" />
          </div>
        </div>
      </div>
    </header>
  );
}

/** Lightweight static Suspense fallback matching Footer footprint without calling useSiteContent or rendering on /admin. */
export function FooterFallback() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer
      aria-hidden="true"
      className="w-full bg-slate-950 text-slate-400 border-t border-slate-800"
    >
      <div className="max-w-7xl mx-auto px-6 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8 animate-pulse">
          <div className="lg:col-span-4 space-y-5">
            <Logo size="lg" variant="dark" />
            <div className="space-y-2 max-w-sm">
              <div className="h-4 w-full rounded bg-slate-900" />
              <div className="h-4 w-5/6 rounded bg-slate-900" />
            </div>
          </div>
          <div className="lg:col-span-2 space-y-3">
            <div className="h-3 w-16 rounded bg-slate-800" />
            <div className="h-4 w-20 rounded bg-slate-900" />
            <div className="h-4 w-24 rounded bg-slate-900" />
            <div className="h-4 w-16 rounded bg-slate-900" />
          </div>
          <div className="lg:col-span-3 space-y-3">
            <div className="h-3 w-24 rounded bg-slate-800" />
            <div className="h-4 w-44 rounded bg-slate-900" />
            <div className="h-4 w-40 rounded bg-slate-900" />
            <div className="h-4 w-48 rounded bg-slate-900" />
          </div>
          <div className="lg:col-span-3 space-y-3">
            <div className="h-3 w-16 rounded bg-slate-800" />
            <div className="h-4 w-36 rounded bg-slate-900" />
            <div className="h-4 w-48 rounded bg-slate-900" />
          </div>
        </div>
      </div>
    </footer>
  );
}
