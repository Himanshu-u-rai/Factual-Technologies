import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

export interface BreadcrumbItem {
  name: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: ReadonlyArray<BreadcrumbItem>;
  tone?: "light" | "dark";
  className?: string;
}

/**
 * Visible editorial breadcrumb bar synced 1:1 with BreadcrumbList JSON-LD structured data.
 */
export default function Breadcrumbs({
  items,
  tone = "light",
  className = "",
}: BreadcrumbsProps) {
  const isDark = tone === "dark";
  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex flex-wrap items-center gap-1.5 text-sm font-medium ${
        isDark ? "text-slate-400" : "text-slate-600"
      } ${className}`.trim()}
    >
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={`${item.name}-${idx}`}>
            {idx > 0 && (
              <ChevronRight
                className={`w-3.5 h-3.5 shrink-0 ${isDark ? "text-slate-600" : "text-slate-400"}`}
                aria-hidden="true"
              />
            )}
            {isLast || !item.href ? (
              <span
                className={
                  isLast
                    ? `${isDark ? "text-white" : "text-slate-900"} font-semibold truncate max-w-[36ch]`
                    : ""
                }
                aria-current={isLast ? "page" : undefined}
              >
                {item.name}
              </span>
            ) : (
              <Link
                href={item.href}
                className={`${
                  isDark ? "hover:text-white" : "hover:text-slate-950"
                } transition-colors py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded`}
              >
                {item.name}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
