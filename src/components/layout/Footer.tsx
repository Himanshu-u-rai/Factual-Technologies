'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import { RiTwitterXFill } from "react-icons/ri";
import Logo from "@/components/ui/Logo";
import ConsentTriggerButton from "@/components/legal/ConsentTriggerButton";
import { useSiteContent } from "@/lib/site-store";
import { PRODUCTS } from "@/lib/products";

export default function Footer() {
  const pathname = usePathname();
  const { content } = useSiteContent();
  const meta = content.meta;

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const socialLinks = [
    {
      name: "LinkedIn",
      href: meta?.socialLinkedIn || "https://linkedin.com",
      icon: FaLinkedinIn,
    },
    {
      name: "Twitter",
      href: meta?.socialTwitter || "https://twitter.com",
      icon: RiTwitterXFill,
    },
    {
      name: "GitHub",
      href: meta?.socialGitHub || "https://github.com",
      icon: FaGithub,
    },
  ];

  const pageLinks = [
    { label: "Home", href: "/" },
    { label: "Services", href: "/services" },
    { label: "Work", href: "/work" },
    { label: "Blog", href: "/blog" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];

  const capabilityLinks = [
    { label: "Digital Product Engineering", href: "/services" },
    { label: "AI Systems & Automation", href: "/services" },
    { label: "Cloud Infrastructure & Data", href: "/services" },
  ];

  const activePageLinks = meta?.navLinks && meta.navLinks.length > 0 ? meta.navLinks : pageLinks;
  const activeCapabilityLinks =
    meta?.footerCapabilityLinks && meta.footerCapabilityLinks.length > 0
      ? meta.footerCapabilityLinks
      : capabilityLinks;

  return (
    <footer className="w-full bg-slate-950 text-slate-300 border-t border-slate-800">
      <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 pt-12 pb-28 lg:pt-20 lg:pb-32">
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-14">
          {/* Column 1: Brand Info */}
          <div className="col-span-2 lg:col-span-4 space-y-4">
            <Link href="/" className="inline-block group">
              <Logo size="lg" variant="dark" />
            </Link>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-md">
              {meta?.description ||
                "Senior engineers building reliable web software, cloud infrastructure, and internal AI tools."}
            </p>

            <div className="flex items-center gap-2 pt-2">
              {socialLinks.map(({ name, href, icon: Icon }) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={name}
                  className="min-w-[44px] min-h-[44px] rounded-full bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-600 flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Navigation */}
          <div className="col-span-1 lg:col-span-2">
            <h3 className="text-sm font-medium text-white tracking-[0.01em] mb-4">
              Company
            </h3>
            <ul className="space-y-3">
              {activePageLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm sm:text-base text-slate-300 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Capabilities */}
          <div className="col-span-1 lg:col-span-3">
            <h3 className="text-sm font-medium text-white tracking-[0.01em] mb-4">
              Capabilities
            </h3>
            <ul className="space-y-3">
              {activeCapabilityLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm sm:text-base text-slate-300 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <h3 className="mt-8 mb-4 text-sm font-medium tracking-[0.01em] text-white">Products</h3>
            <ul className="space-y-3">
              {PRODUCTS.map(p => <li key={p.slug}><Link href={`/products/${p.slug}`} className="text-sm sm:text-base text-slate-300 hover:text-white transition-colors">{p.name} — {p.category}</Link></li>)}
              <li><Link href="/products" className="text-sm sm:text-base text-slate-300 hover:text-white transition-colors">All products</Link></li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className="col-span-2 lg:col-span-3 space-y-3 min-w-0">
            <h3 className="text-sm font-medium text-white tracking-[0.01em] mb-4">
              Office
            </h3>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {content.contactPage?.officeAddress || meta?.address || "Kutch, Gujarat, India"}
            </p>
            <p className="text-sm sm:text-base text-slate-200 pt-1">
              <a
                href={`mailto:${content.contactPage?.email || meta?.email || "contact@factualtechnologies.tech"}`}
                className="hover:text-white transition-colors break-normal inline-block max-w-full underline underline-offset-4 decoration-slate-700 hover:decoration-white"
              >
                {(() => {
                  const email = content.contactPage?.email || meta?.email || "contact@factualtechnologies.tech";
                  return email.includes("@") ? (
                    <>
                      {email.split("@")[0]}@<wbr />
                      {email.split("@")[1]}
                    </>
                  ) : (
                    email
                  );
                })()}
              </a>
            </p>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-16 pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-300">
          <p>{meta?.copyright || "© 2026 Factual Technologies. All rights reserved."}</p>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy Notice
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
            <ConsentTriggerButton
              label="Consent Settings"
              className="hover:text-white transition-colors cursor-pointer"
            />
            <Link href="/contact" className="hover:text-white transition-colors">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
