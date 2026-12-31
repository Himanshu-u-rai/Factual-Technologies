'use client';

import React, { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import { RiTwitterXFill } from "react-icons/ri";
import Logo from "@/components/ui/Logo";
import ConsentTriggerButton from "@/components/legal/ConsentTriggerButton";
import { sanitizeSafeUrl } from "@/lib/admin-types";
import { sanitizeFooter } from "@/lib/site-defaults";
import { useSiteContent } from "@/lib/site-store";
import { PRODUCTS } from "@/lib/products";

const LINK_CLASS =
  "group relative inline-flex items-center gap-1.5 text-base sm:text-lg text-slate-300 hover:text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 rounded-sm";

const UNDERLINE_CLASS =
  "relative after:content-[''] after:absolute after:left-0 after:-bottom-0.5 after:h-px after:w-full after:bg-white after:origin-left after:scale-x-0 group-hover:after:scale-x-100 after:transition-transform after:duration-300 after:ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:after:transition-none transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none";

const LEGAL_LINK_CLASS =
  "relative hover:text-white transition-colors duration-200 after:content-[''] after:absolute after:left-0 after:-bottom-0.5 after:h-px after:w-full after:bg-white after:origin-left after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-300 after:ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:after:transition-none";

function AnimatedFooterLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className={LINK_CLASS}>
      <span className={UNDERLINE_CLASS}>{children}</span>
      <ArrowUpRight
        aria-hidden="true"
        className="w-3.5 h-3.5 text-slate-400 opacity-0 -translate-x-1 translate-y-0.5 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:text-white transition-[opacity,transform,color] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none shrink-0"
      />
    </Link>
  );
}

function AnimatedFooterWordmark({ label = "Factual" }: { label?: string }) {
  const prefersReduced = Boolean(useReducedMotion());
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [spot, setSpot] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ["start end", "end end"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 22,
    mass: 0.5,
  });
  const riseY = useTransform(smoothProgress, [0, 1], [84, 0]);
  const riseOpacity = useTransform(smoothProgress, [0, 0.7], [0.15, 1]);

  const chars = Array.from(label);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || !boxRef.current) return;
    const rect = boxRef.current.getBoundingClientRect();
    setSpot({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="select-none w-full pt-8 sm:pt-12 overflow-hidden flex justify-center"
    >
      <div className="translate-y-[22%]">
      <motion.div
        ref={boxRef}
        onPointerMove={handleMove}
        onPointerLeave={() => {
          setSpot((prev) => ({ ...prev, active: false }));
          setHoverIdx(null);
        }}
        style={prefersReduced ? undefined : { y: riseY, opacity: riseOpacity }}
        className="relative inline-flex whitespace-nowrap font-display font-semibold tracking-[-0.045em] leading-[0.78] text-[clamp(5.5rem,23vw,20rem)] will-change-transform"
      >
        {chars.map((char, idx) => {
          const dist = hoverIdx === null ? 99 : Math.abs(idx - hoverIdx);
          const liftY = dist === 0 ? -16 : dist === 1 ? -7 : 0;

          return (
            <motion.span
              key={`${char}-${idx}`}
              animate={prefersReduced ? undefined : { y: liftY }}
              transition={{ type: "spring", stiffness: 200, damping: 24, mass: 0.7 }}
              onPointerEnter={() => !prefersReduced && setHoverIdx(idx)}
              className="ft-footer-wordmark relative inline-block cursor-default"
            >
              {char}
              <span className="ft-footer-wordmark-sheen pointer-events-none absolute inset-0">
                {char}
              </span>
            </motion.span>
          );
        })}

        <span
          className="pointer-events-none absolute inset-0 text-white transition-opacity duration-300 ease-out"
          style={{
            opacity: spot.active && !prefersReduced ? 0.92 : 0,
            WebkitMaskImage: `radial-gradient(circle 190px at ${spot.x}% ${spot.y}%, #000 0%, transparent 72%)`,
            maskImage: `radial-gradient(circle 190px at ${spot.x}% ${spot.y}%, #000 0%, transparent 72%)`,
          }}
        >
          {label}
        </span>
      </motion.div>
      </div>
    </div>
  );
}

export default function Footer() {
  const pathname = usePathname();
  const { content } = useSiteContent();
  const meta = content.meta;
  const cfg = sanitizeFooter(content.footer);

  if (pathname?.startsWith("/admin") || !cfg.enabled) {
    return null;
  }

  const socialLinks = [
    meta?.socialLinkedIn
      ? { name: "LinkedIn", href: sanitizeSafeUrl(meta.socialLinkedIn, ""), icon: FaLinkedinIn }
      : null,
    meta?.socialTwitter
      ? { name: "Twitter", href: sanitizeSafeUrl(meta.socialTwitter, ""), icon: RiTwitterXFill }
      : null,
    meta?.socialGitHub
      ? { name: "GitHub", href: sanitizeSafeUrl(meta.socialGitHub, ""), icon: FaGithub }
      : null,
  ].filter(
    (item): item is { name: string; href: string; icon: typeof FaLinkedinIn } =>
      item !== null && Boolean(item.href)
  );

  const pageLinks = [
    { label: "Home", href: "/" },
    { label: "Services", href: "/services" },
    { label: "Work", href: "/work" },
    { label: "Blog", href: "/blog" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];

  const capabilityLinks = [
    { label: "Digital Product Engineering", href: "/services/digital-product-engineering" },
    { label: "AI Systems & Automation", href: "/services/ai-systems-automation" },
    { label: "Cloud Infrastructure & Data", href: "/services/cloud-infrastructure-data" },
  ];

  const activePageLinks = meta?.navLinks && meta.navLinks.length > 0 ? meta.navLinks : pageLinks;
  const activeCapabilityLinks =
    meta?.footerCapabilityLinks && meta.footerCapabilityLinks.length > 0
      ? meta.footerCapabilityLinks
      : capabilityLinks;
  const activeProducts = (content.products ?? PRODUCTS).filter(
    (p) => !("enabled" in p && p.enabled === false)
  );

  const email = content.contactPage?.email || meta?.email || "contact@factualtechnologies.tech";
  const showMiddleColumn = cfg.showCapabilitiesColumn || cfg.showProductsColumn;
  const splitMiddle =
    cfg.showCapabilitiesColumn &&
    cfg.showProductsColumn &&
    (!cfg.showOfficeColumn || !cfg.showNavColumn);
  const onlyBrandVisible = !cfg.showNavColumn && !showMiddleColumn && !cfg.showOfficeColumn;

  const capabilitiesBlock = cfg.showCapabilitiesColumn ? (
    <>
      <h3 className="text-xs font-mono text-slate-500 mb-5">{cfg.capabilitiesHeading}</h3>
      <ul className="space-y-4">
        {activeCapabilityLinks.map((link) => (
          <li key={link.label}>
            <AnimatedFooterLink href={sanitizeSafeUrl(link.href, "/services")}>
              {link.label}
            </AnimatedFooterLink>
          </li>
        ))}
      </ul>
    </>
  ) : null;

  const productsBlock = cfg.showProductsColumn ? (
    <>
      <h3
        className={`${
          !splitMiddle && cfg.showCapabilitiesColumn ? "mt-10" : ""
        } mb-5 text-xs font-mono text-slate-500`}
      >
        {cfg.productsHeading}
      </h3>
      <ul className="space-y-4">
        {activeProducts.map((p) => (
          <li key={p.slug}>
            <AnimatedFooterLink href={`/products/${p.slug}`}>{p.name}</AnimatedFooterLink>
          </li>
        ))}
        <li>
          <AnimatedFooterLink href="/products">All products</AnimatedFooterLink>
        </li>
      </ul>
    </>
  ) : null;

  return (
    <footer className="w-full min-h-[88svh] bg-slate-950 text-slate-300 border-t border-white/10 flex flex-col justify-between overflow-x-clip">
      <div className="max-w-[1360px] w-full mx-auto px-6 sm:px-10 lg:px-12 pt-20 sm:pt-28 lg:pt-32 flex-1 flex flex-col justify-between gap-16 sm:gap-20">
        {/* Top Monumental Statement + Primary Action */}
        <div className="pb-14 sm:pb-20 border-b border-white/10 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="space-y-5 max-w-3xl">
            <p className="text-xs font-mono text-slate-500">{cfg.ctaEyebrow}</p>
            <h2 className="font-display text-4xl sm:text-5xl lg:text-7xl font-semibold tracking-tight text-white leading-[1.02] [text-wrap:balance]">
              {cfg.ctaHeadline}
            </h2>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-4 shrink-0">
            <Link
              href={sanitizeSafeUrl(cfg.ctaHref, "/contact")}
              className="group inline-flex items-center gap-3 font-display text-2xl sm:text-3xl font-medium text-white pb-2 border-b border-white/30 hover:border-blue-400 hover:text-blue-400 transition-colors duration-250 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-t"
            >
              <span>{cfg.ctaLinkLabel}</span>
              <ArrowUpRight
                aria-hidden="true"
                className="w-7 h-7 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1 group-hover:-translate-y-1 motion-reduce:transition-none"
              />
            </Link>

            <a
              href={`mailto:${email}`}
              className="group relative text-sm sm:text-base text-slate-400 hover:text-white transition-colors break-normal lg:whitespace-nowrap after:content-[''] after:absolute after:left-0 after:-bottom-0.5 after:h-px after:w-full after:bg-white after:origin-left after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-300 after:ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:after:transition-none"
            >
              {email.includes("@") ? (
                <>
                  {email.split("@")[0]}@<wbr />
                  {email.split("@")[1]}
                </>
              ) : (
                email
              )}
            </a>
          </div>
        </div>

        {/* Spacious Navigation Grid (Preserves All CMS Toggles & Reflow) */}
        <div className="grid grid-cols-2 lg:flex lg:items-start lg:justify-between gap-10 sm:gap-12 lg:gap-16">
          <div className={`col-span-2 lg:flex-1 space-y-5 ${onlyBrandVisible ? "lg:max-w-lg" : "lg:max-w-sm"}`}>
            <Link href="/" className="inline-block group transition-opacity hover:opacity-85">
              <Logo size="lg" variant="dark" />
            </Link>
            <p className="text-sm sm:text-base text-slate-400 leading-relaxed max-w-md">
              {meta?.description ||
                "Software, web platforms, and internal tools built directly with our engineering team."}
            </p>
            {cfg.showSocials && socialLinks.length > 0 && (
              <div className="flex items-center gap-2.5 pt-2">
                {socialLinks.map(({ name, href, icon: Icon }) => (
                  <a
                    key={name}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={name}
                    className="min-w-[44px] min-h-[44px] rounded-full bg-slate-900 border border-white/12 text-slate-300 hover:text-white hover:border-white/40 hover:-translate-y-0.5 flex items-center justify-center transition-[color,border-color,transform] duration-200 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {cfg.showNavColumn && (
            <div className="col-span-1 lg:shrink-0">
              <h3 className="text-xs font-mono text-slate-500 mb-5">{cfg.navHeading}</h3>
              <ul className="space-y-4">
                {activePageLinks.map((link) => (
                  <li key={link.label}>
                    <AnimatedFooterLink href={sanitizeSafeUrl(link.href, "/")}>
                      {link.label}
                    </AnimatedFooterLink>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {splitMiddle ? (
            <>
              <div className="col-span-1 lg:shrink-0">{capabilitiesBlock}</div>
              <div className="col-span-2 sm:col-span-1 lg:shrink-0">{productsBlock}</div>
            </>
          ) : (
            showMiddleColumn && (
              <div className="col-span-1 lg:shrink-0">
                {capabilitiesBlock}
                {productsBlock}
              </div>
            )
          )}

          {cfg.showOfficeColumn && (
            <div className="col-span-2 lg:shrink-0 space-y-4 min-w-0">
              <h3 className="text-xs font-mono text-slate-500 mb-5">{cfg.officeHeading}</h3>
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xs">
                {content.contactPage?.officeAddress || meta?.address || "Kutch, Gujarat, India"}
              </p>
            </div>
          )}
        </div>

      </div>

      {/* Monumental Centered Sunk Wordmark with Stagger Rise, Border Gloss & Cursor Fill */}
      <AnimatedFooterWordmark label={cfg.wordmark} />

      {/* Bottom Legal Bar (Clears Mobile Fixed Floating Dock) */}
      <div className="relative w-full border-t border-white/10 overflow-hidden">
        <span
          aria-hidden="true"
          className="ft-footer-hairline-gloss pointer-events-none absolute top-0 left-0 h-px w-1/3 bg-gradient-to-r from-transparent via-white/75 to-transparent"
        />
        <div className="max-w-[1360px] w-full mx-auto px-6 sm:px-10 lg:px-12 pb-32 pt-6">
          <div
            className={`flex flex-col sm:flex-row items-center gap-4 text-sm text-slate-400 ${
              cfg.showLegalLinks ? "justify-between" : "justify-center"
            }`}
          >
            <p>{meta?.copyright || "© 2026 Factual Technologies. All rights reserved."}</p>
            {cfg.showLegalLinks && (
              <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-2">
                <Link href="/privacy" className={LEGAL_LINK_CLASS}>
                  {cfg.privacyLabel}
                </Link>
                <Link href="/terms" className={LEGAL_LINK_CLASS}>
                  {cfg.termsLabel}
                </Link>
                <ConsentTriggerButton
                  label={cfg.consentLabel}
                  className={`${LEGAL_LINK_CLASS} cursor-pointer`}
                />
                <Link href="/contact" className={LEGAL_LINK_CLASS}>
                  {cfg.contactLabel}
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
