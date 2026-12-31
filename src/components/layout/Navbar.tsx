'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Mail } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { navLinks, siteConfig as defaultSiteConfig } from "@/lib/data";
import { sanitizeSafeUrl } from "@/lib/admin-types";
import { hexToRgba, sanitizeNavbar } from "@/lib/site-defaults";
import Button from "@/components/ui/Button";
import Logo from "@/components/ui/Logo";
import { EASE_ARCHITECTURAL } from "@/components/motion-primitives";
import { useSiteContent } from "@/lib/site-store";

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const [prevPathname, setPrevPathname] = useState(pathname);
  const { content } = useSiteContent();
  const meta = content.meta;
  const navCfg = sanitizeNavbar(content.navbar);
  const activeNavLinks = meta?.navLinks && meta.navLinks.length > 0 ? meta.navLinks : navLinks;
  const projectCount = content.projects?.length ?? 0;

  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    if (menuOpen) setMenuOpen(false);
  }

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
    meta?.socialLinkedIn ? { label: "LinkedIn", href: sanitizeSafeUrl(meta.socialLinkedIn, "") } : null,
    meta?.socialTwitter ? { label: "X (Twitter)", href: sanitizeSafeUrl(meta.socialTwitter, "") } : null,
    meta?.socialGitHub ? { label: "GitHub", href: sanitizeSafeUrl(meta.socialGitHub, "") } : null,
  ].filter((item): item is { label: string; href: string } => item !== null && Boolean(item.href));

  const contactEmail = content.contactPage?.email || meta?.email || defaultSiteConfig.email;
  const officeLocation = content.contactPage?.officeAddress || meta?.address || defaultSiteConfig.address;

  const dockJustify =
    navCfg.dockPosition === "bottom-left"
      ? "justify-start"
      : navCfg.dockPosition === "bottom-right"
        ? "justify-end"
        : "justify-center";

  const showConnectColumn = navCfg.menuShowConnect && socialItems.length > 0;
  const showContactColumn = navCfg.menuShowEmail || navCfg.menuShowStudio;
  const showMenuFooter = showConnectColumn || showContactColumn;
  const topBarBgStyle = navCfg.topBarBlur ? hexToRgba(navCfg.topBarBg, 0.9) : navCfg.topBarBg;

  return (
    <>
      {navCfg.showTopBar && (
        <header
          style={{
            backgroundColor: topBarBgStyle,
            borderBottomColor: navCfg.topBarShowBorder ? navCfg.topBarBorder : "transparent",
            paddingTop: `${navCfg.topBarPaddingY}px`,
            paddingBottom: `${navCfg.topBarPaddingY}px`,
          }}
          className={`fixed top-0 left-0 right-0 z-40 ${
            navCfg.topBarShowBorder ? "border-b" : ""
          } ${navCfg.topBarBlur ? "backdrop-blur-md" : ""}`}
        >
          <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-2">
            {meta?.announcementEnabled && (
              <div className="flex justify-center">
                <Link
                  href={sanitizeSafeUrl(meta.announcementLink || "/services", "/services")}
                  style={{
                    backgroundColor: navCfg.announcementBg,
                    color: navCfg.announcementTextColor,
                  }}
                  className="inline-flex items-center px-4 py-1 rounded-full text-xs font-medium hover:opacity-90 transition-opacity"
                >
                  <span>{meta.announcementText || "Now booking discovery calls"}</span>
                </Link>
              </div>
            )}

            <div className="flex items-center justify-between gap-3">
              <Link
                href="/"
                aria-label="Factual Technologies Home"
                className="group inline-flex items-center shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-4"
              >
                <Logo size="md" variant={navCfg.topBarLogoVariant} />
              </Link>

              {navCfg.showTopCta && navCfg.topCtaText && (
                <div className="shrink-0">
                  <Button
                    href={navCfg.topCtaHref}
                    variant="primary"
                    size="sm"
                    style={{
                      backgroundColor: navCfg.topCtaBg,
                      color: navCfg.topCtaTextColor,
                      borderColor: navCfg.topCtaBg,
                    }}
                    className="whitespace-nowrap border border-white/25 shadow-[0_10px_28px_rgba(2,6,23,0.18)]"
                  >
                    {navCfg.topCtaText}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </header>
      )}

      {/* POP-OUT BACKDROP BLUR OVERLAY */}
      <AnimatePresence>
        {menuOpen && navCfg.showBottomDock && (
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
      {navCfg.showBottomDock && (
        <div
          className={`fixed bottom-4 sm:bottom-6 inset-x-0 z-50 px-4 sm:px-6 pointer-events-none flex ${dockJustify}`}
        >
          <div
            className="relative w-full pointer-events-auto"
            style={{ maxWidth: `${navCfg.dockMaxWidth}px` }}
          >
            <AnimatePresence>
              {menuOpen && (
                <motion.nav
                  id="bottom-dock-menu"
                  aria-label="Primary Navigation"
                  initial={{ opacity: 0, y: 16, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 12, scale: 0.96 }}
                  transition={{ duration: 0.32, ease: EASE_ARCHITECTURAL }}
                  style={{
                    transformOrigin: "bottom center",
                    backgroundColor: navCfg.menuBg,
                    color: navCfg.menuTextColor,
                  }}
                  className="absolute inset-x-0 -bottom-2 z-10 rounded-[28px] border border-slate-200/80 shadow-[0_24px_64px_rgba(2,6,23,0.22)] overflow-hidden"
                >
                  <div className="p-5 sm:p-6 pb-[72px] sm:pb-[80px] max-h-[calc(100dvh-6.5rem)] overflow-y-auto">
                    {navCfg.menuHeading && (
                      <p
                        className="text-xs font-medium tracking-[0.01em] mb-3"
                        style={{ color: navCfg.menuMutedColor }}
                      >
                        {navCfg.menuHeading}
                      </p>
                    )}

                    <ul className="flex flex-col gap-1">
                      {activeNavLinks.map((link) => {
                        const isActive =
                          link.href === "/"
                            ? pathname === "/"
                            : pathname === link.href || pathname?.startsWith(`${link.href}/`);
                        const showCount =
                          navCfg.menuShowProjectCount && link.href === "/work" && projectCount > 0;

                        return (
                          <li key={link.href}>
                            <Link
                              href={sanitizeSafeUrl(link.href, "/")}
                              onClick={() => setMenuOpen(false)}
                              style={{
                                color: isActive ? navCfg.menuAccentColor : navCfg.menuTextColor,
                              }}
                              className={`group flex items-center justify-between min-h-[42px] px-2.5 -mx-2.5 rounded-xl text-base sm:text-[17px] font-semibold tracking-tight transition-[color,background-color,transform] duration-200 ${
                                isActive
                                  ? "bg-slate-50"
                                  : "hover:bg-slate-50 hover:translate-x-0.5"
                              }`}
                            >
                              <span className="inline-flex items-baseline gap-1.5">
                                <span>{link.label}</span>
                                {showCount && (
                                  <sup
                                    className="text-xs font-mono font-medium"
                                    style={{ color: navCfg.menuMutedColor }}
                                  >
                                    ({projectCount})
                                  </sup>
                                )}
                              </span>
                              <ArrowUpRight
                                aria-hidden="true"
                                style={isActive ? { color: navCfg.menuAccentColor } : undefined}
                                className={`w-4 h-4 shrink-0 transition-[color,opacity,transform] duration-200 ${
                                  isActive
                                    ? "opacity-100"
                                    : "text-slate-400 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                }`}
                              />
                            </Link>
                          </li>
                        );
                      })}
                    </ul>

                    {navCfg.menuShowCta && navCfg.menuCtaText && (
                      <div className="mt-4">
                        <Button
                          href={navCfg.menuCtaHref}
                          variant="primary"
                          size="md"
                          onClick={() => setMenuOpen(false)}
                          style={{
                            backgroundColor: navCfg.menuCtaBg,
                            color: navCfg.menuCtaTextColor,
                          }}
                          className="inline-flex items-center gap-2 rounded-full shadow-sm"
                        >
                          <span>{navCfg.menuCtaText}</span>
                          <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    )}

                    {showMenuFooter && (
                      <div
                        className={`mt-5 pt-4 border-t border-slate-200/80 grid grid-cols-1 gap-4 text-xs ${
                          showConnectColumn && showContactColumn
                            ? "sm:grid-cols-[96px_minmax(0,1fr)]"
                            : ""
                        }`}
                      >
                        {showConnectColumn && (
                          <div>
                            <p
                              className="text-xs font-medium mb-2"
                              style={{ color: navCfg.menuMutedColor }}
                            >
                              Connect
                            </p>
                            <ul className="space-y-1.5">
                              {socialItems.map((item) => (
                                <li key={item.label}>
                                  <a
                                    href={item.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{ color: navCfg.menuTextColor }}
                                    className="font-medium hover:opacity-75 transition-opacity"
                                  >
                                    {item.label}
                                  </a>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {showContactColumn && (
                          <div className="space-y-3 min-w-0">
                            {navCfg.menuShowEmail && (
                              <div>
                                <p
                                  className="text-xs font-medium mb-1"
                                  style={{ color: navCfg.menuMutedColor }}
                                >
                                  Drop us a line
                                </p>
                                <a
                                  href={`mailto:${contactEmail}`}
                                  style={{ color: navCfg.menuTextColor }}
                                  className="block text-xs font-medium hover:opacity-75 transition-opacity break-normal"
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
                            )}
                            {navCfg.menuShowStudio && (
                              <div>
                                <p
                                  className="text-xs font-medium mb-1"
                                  style={{ color: navCfg.menuMutedColor }}
                                >
                                  Studio
                                </p>
                                <p
                                  className="font-medium"
                                  style={{ color: navCfg.menuTextColor }}
                                >
                                  {officeLocation}
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </motion.nav>
              )}
            </AnimatePresence>

            {/* BOTTOM FLOATING PILL */}
            <div
              role="region"
              aria-label="Navigation trigger"
              style={{
                backgroundColor: navCfg.dockBg,
                color: navCfg.dockTextColor,
              }}
              className="relative z-20 mx-auto w-[calc(100%-16px)] h-[52px] sm:h-[54px] rounded-full px-5 flex items-center justify-between shadow-[0_14px_34px_rgba(2,6,23,0.3)]"
            >
              <Link
                href="/"
                onClick={() => setMenuOpen(false)}
                aria-label="Factual Technologies Home"
                className="group inline-flex items-center gap-2.5 shrink-0 leading-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-full"
              >
                <Logo
                  variant={navCfg.dockLogoVariant}
                  size="sm"
                  showText={false}
                  className="[&>div]:!h-[22px]"
                />
                {navCfg.dockLabel && (
                  <span
                    className="font-sans text-[15px] sm:text-base font-semibold tracking-tight leading-none whitespace-nowrap"
                    style={{ color: navCfg.dockTextColor }}
                  >
                    {navCfg.dockLabel}
                  </span>
                )}
              </Link>

              <button
                type="button"
                aria-expanded={menuOpen}
                aria-controls="bottom-dock-menu"
                aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                onClick={() => setMenuOpen((prev) => !prev)}
                style={{ color: navCfg.dockTextColor }}
                className="h-10 sm:h-11 inline-flex items-center gap-2 text-[13px] sm:text-sm font-medium hover:opacity-80 leading-none transition-opacity cursor-pointer [touch-action:manipulation] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-full px-1"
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
                <span>{menuOpen ? navCfg.dockCloseText : navCfg.dockMenuText}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Navbar;
