'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Mail } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { navLinks, siteConfig as defaultSiteConfig } from "@/lib/data";
import Button from "@/components/ui/Button";
import Logo from "@/components/ui/Logo";
import { EASE_ARCHITECTURAL } from "@/components/motion-primitives";
import { useSiteContent } from "@/lib/site-store";

export function Navbar() {
  const [scrollPercent, setScrollPercent] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const [prevPathname, setPrevPathname] = useState(pathname);
  const { content } = useSiteContent();
  const meta = content.meta;
  const activeNavLinks = meta?.navLinks && meta.navLinks.length > 0 ? meta.navLinks : navLinks;
  const projectCount = content.projects?.length ?? 0;

  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    if (menuOpen) setMenuOpen(false);
  }

  useEffect(() => {
    const updateScrollMetrics = () => {
      const y = window.scrollY || 0;
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const pct = maxScroll > 0 ? Math.min(100, Math.max(0, Math.round((y / maxScroll) * 100))) : 0;
      setScrollPercent(pct);
    };

    updateScrollMetrics();
    window.addEventListener("scroll", updateScrollMetrics, { passive: true });
    window.addEventListener("resize", updateScrollMetrics, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScrollMetrics);
      window.removeEventListener("resize", updateScrollMetrics);
    };
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const socialItems = [
    { label: "LinkedIn", href: meta?.socialLinkedIn || "https://linkedin.com" },
    { label: "X (Twitter)", href: meta?.socialTwitter || "https://twitter.com" },
    { label: "GitHub", href: meta?.socialGitHub || "https://github.com" },
  ];

  const contactEmail = content.contactPage?.email || meta?.email || defaultSiteConfig.email;
  const officeLocation = content.contactPage?.officeAddress || meta?.address || defaultSiteConfig.address;

  return (
    <>
      {/* TOP BAR: Logo (left) + Book a call CTA (right), completely borderless */}
      <header className="fixed top-0 left-0 right-0 z-40 pointer-events-none pt-3 sm:pt-4">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-2">
          {meta?.announcementEnabled && (
            <div className="flex justify-center pointer-events-auto">
              <Link
                href={meta.announcementLink || "/services"}
                className="inline-flex items-center px-4 py-1 rounded-full bg-slate-950 text-white text-xs font-medium hover:bg-slate-800 transition-colors"
              >
                <span>{meta.announcementText || "Architecture audit slots open for Q4 scheduling"}</span>
              </Link>
            </div>
          )}

          <div className="flex items-center justify-between gap-3">
            <Link
              href="/"
              aria-label="Factual Technologies Home"
              className="group pointer-events-auto inline-flex items-center shrink-0 rounded-full bg-white/92 backdrop-blur-md border border-slate-200/80 shadow-xs px-2.5 sm:px-3.5 py-1.5 -ml-2.5 sm:-ml-3.5 transition-[background-color,box-shadow] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950"
            >
              <Logo size="md" variant="light" />
            </Link>

            <div className="pointer-events-auto shrink-0">
              <Button
                href="/contact"
                variant="primary"
                size="sm"
                className="whitespace-nowrap border border-white/25 shadow-[0_10px_28px_rgba(2,6,23,0.18)]"
              >
                Book a call
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* POP-OUT BACKDROP BLUR OVERLAY */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="bottom-dock-backdrop"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-40 bg-slate-950/35 md:backdrop-blur-md"
          />
        )}
      </AnimatePresence>

      {/* BOTTOM FLOATING CAPSULE DOCK + UPWARD POP-OUT MENU */}
      <div className="fixed bottom-4 sm:bottom-6 inset-x-0 z-50 px-4 pointer-events-none flex justify-center">
        <div className="relative w-full max-w-[330px] sm:max-w-[356px] pointer-events-auto">
          <AnimatePresence>
            {menuOpen && (
              <motion.nav
                id="bottom-dock-menu"
                aria-label="Primary Navigation"
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.96 }}
                transition={{ duration: 0.32, ease: EASE_ARCHITECTURAL }}
                style={{ transformOrigin: "bottom center" }}
                className="absolute inset-x-0 -bottom-2 z-10 rounded-[28px] bg-white border border-slate-200/80 shadow-[0_24px_64px_rgba(2,6,23,0.22)] text-slate-950 overflow-hidden"
              >
                <div className="p-5 sm:p-6 pb-[74px] sm:pb-[78px] max-h-[calc(100dvh-6.5rem)] overflow-y-auto">
                  <p className="text-xs font-medium text-slate-500 tracking-[0.01em] mb-3">
                    Menu
                  </p>

                  <ul className="flex flex-col gap-1">
                    {activeNavLinks.map((link) => {
                      const isActive =
                        link.href === "/"
                          ? pathname === "/"
                          : pathname === link.href || pathname?.startsWith(`${link.href}/`);
                      const showCount = link.href === "/work" && projectCount > 0;

                      return (
                        <li key={link.href}>
                          <Link
                            href={link.href}
                            onClick={() => setMenuOpen(false)}
                            className={`group flex items-center justify-between min-h-[42px] px-2.5 -mx-2.5 rounded-xl text-base sm:text-[17px] font-semibold tracking-tight transition-[color,background-color,transform] duration-200 ${
                              isActive
                                ? "text-blue-700 bg-slate-50"
                                : "text-slate-900 hover:bg-slate-50 hover:text-blue-700 hover:translate-x-0.5"
                            }`}
                          >
                            <span className="inline-flex items-baseline gap-1.5">
                              <span>{link.label}</span>
                              {showCount && (
                                <sup className="text-xs font-mono text-slate-500 font-medium">
                                  ({projectCount})
                                </sup>
                              )}
                            </span>
                            <ArrowUpRight
                              aria-hidden="true"
                              className={`w-4 h-4 shrink-0 transition-[color,opacity,transform] duration-200 ${
                                isActive
                                  ? "text-blue-600 opacity-100"
                                  : "text-slate-400 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              }`}
                            />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="mt-4">
                    <Button
                      href="/contact"
                      variant="primary"
                      size="md"
                      onClick={() => setMenuOpen(false)}
                      className="inline-flex items-center gap-2 rounded-full bg-slate-950 text-white hover:bg-slate-800 shadow-sm"
                    >
                      <span>Book a call</span>
                      <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                    </Button>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-[96px_minmax(0,1fr)] gap-4 text-xs">
                    <div>
                      <p className="text-xs font-medium text-slate-500 mb-2">
                        Connect
                      </p>
                      <ul className="space-y-1.5">
                        {socialItems.map((item) => (
                          <li key={item.label}>
                            <a
                              href={item.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-medium text-slate-800 hover:text-slate-950 transition-colors"
                            >
                              {item.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-3 min-w-0">
                      <div>
                        <p className="text-xs font-medium text-slate-500 mb-1">
                          Drop us a line
                        </p>
                        <a
                          href={`mailto:${contactEmail}`}
                          className="block text-xs font-medium text-slate-800 hover:text-blue-700 transition-colors break-normal"
                        >
                          {contactEmail.includes("@") ? (
                            <>
                              {contactEmail.split("@")[0]}@<wbr />
                              {contactEmail.split("@")[1]}
                            </>
                          ) : (
                            contactEmail
                          )}
                        </a>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-500 mb-1">
                          Studio
                        </p>
                        <p className="font-medium text-slate-800">
                          {officeLocation}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.nav>
            )}
          </AnimatePresence>

          {/* BOTTOM DARK FLOATING PILL */}
          <div
            role="region"
            aria-label="Scroll progress and navigation trigger"
            className="relative z-20 mx-auto w-[calc(100%-16px)] h-[52px] sm:h-[54px] rounded-full bg-[#09090b] text-white px-5 flex items-center justify-between shadow-[0_14px_34px_rgba(2,6,23,0.3)]"
          >
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              aria-label="Factual Technologies Home"
              className="group inline-flex items-center gap-2.5 shrink-0 leading-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-full"
            >
              <Logo variant="dark" size="sm" showText={false} className="[&>div]:!h-[22px]" />
              <span className="font-sans text-[15px] sm:text-base font-semibold tracking-tight text-white leading-none whitespace-nowrap">
                Factual
              </span>
            </Link>

            <div className="flex items-center gap-3 leading-none">
              <span
                aria-label={`Page scroll progress ${scrollPercent} percent`}
                className="font-sans text-[13px] sm:text-sm font-medium tabular-nums text-white/90 min-w-[34px] text-right leading-none select-none"
              >
                {scrollPercent}%
              </span>

              <span aria-hidden="true" className="h-4 w-px bg-white/25 shrink-0" />

              <button
                type="button"
                aria-expanded={menuOpen}
                aria-controls="bottom-dock-menu"
                aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                onClick={() => setMenuOpen((prev) => !prev)}
                className="h-10 sm:h-11 inline-flex items-center gap-2 text-[13px] sm:text-sm font-medium text-white hover:text-white/80 leading-none transition-colors cursor-pointer [touch-action:manipulation] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-full px-1"
              >
                <span aria-hidden="true" className="relative w-4 h-4 flex items-center justify-center shrink-0">
                  <span
                    className={`absolute h-[1.5px] w-4 rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      menuOpen ? "translate-y-0 rotate-45" : "-translate-y-[3.5px] rotate-0"
                    }`}
                  />
                  <span
                    className={`absolute h-[1.5px] w-4 rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      menuOpen ? "translate-y-0 -rotate-45" : "translate-y-[3.5px] rotate-0"
                    }`}
                  />
                </span>
                <span>{menuOpen ? "Close" : "Menu"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Navbar;
