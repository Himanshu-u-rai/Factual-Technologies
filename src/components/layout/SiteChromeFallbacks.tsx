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
    <>
      <header
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-40 pt-3 sm:pt-4 pointer-events-none"
      >
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 flex items-center justify-between gap-3">
          <div className="inline-flex items-center shrink-0 px-2.5 sm:px-3.5 py-1.5 -ml-2.5 sm:-ml-3.5">
            <Logo size="md" variant="light" />
          </div>
          <span className="h-11 w-28 rounded-full bg-slate-900/10" />
        </div>
      </header>
      <div
        aria-hidden="true"
        className="fixed bottom-4 sm:bottom-6 inset-x-0 z-50 px-4 pointer-events-none flex justify-center"
      >
        <div className="w-[314px] sm:w-[340px] h-[52px] sm:h-[54px] rounded-full bg-[#09090b] px-5 flex items-center justify-between shadow-[0_14px_34px_rgba(2,6,23,0.28)]">
          <div className="inline-flex items-center gap-2.5 shrink-0 leading-none">
            <Logo variant="dark" size="sm" showText={false} className="[&>div]:!h-[22px]" />
            <span className="font-sans text-[15px] sm:text-base font-semibold tracking-tight text-white leading-none">
              Factual
            </span>
          </div>
          <div className="flex items-center gap-3 leading-none">
            <span className="font-sans text-[13px] sm:text-sm font-medium tabular-nums text-white/85">0%</span>
            <span className="h-4 w-px bg-white/25" />
            <span className="text-[13px] sm:text-sm font-medium text-white/95">Menu</span>
          </div>
        </div>
      </div>
    </>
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
      <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 pt-12 pb-24 lg:pt-20 lg:pb-28">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-10 xl:gap-14 animate-pulse">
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
