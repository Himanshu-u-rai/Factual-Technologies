'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { PiShieldCheckDuotone } from 'react-icons/pi';
import Button from '@/components/ui/Button';
import DecryptedText from '@/components/ui/DecryptedText';
import Logo from '@/components/ui/Logo';
import ShapeGrid from '@/components/ui/ShapeGrid';
import SpotlightCard from '@/components/ui/SpotlightCard';

export interface AdminAuthShellProps {
  children: React.ReactNode;
  securityLabel?: string;
  backHref?: string;
  backLabel?: string;
  aside?: React.ReactNode;
  headerAction?: React.ReactNode;
}

/**
 * Unified frame for all Admin authentication and setup routes, matching the public site grid,
 * standardized Button/Logo header chrome, subtle ShapeGrid backdrop, and ReactBits SpotlightCard container.
 */
export default function AdminAuthShell({
  children,
  securityLabel = 'ADMIN_WORKSPACE // ENCRYPTED_SESSION',
  backHref = '/',
  backLabel = 'Back to website',
  aside,
  headerAction,
}: AdminAuthShellProps) {
  return (
    <div className="relative min-h-screen bg-[#F8FAFC] text-slate-950 flex flex-col font-sans admin-scope overflow-x-clip">
      {/* Subtle interactive grid texture matching public 404 & surface depth */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-75" aria-hidden="true">
        <ShapeGrid
          cellSize={46}
          lineColor="rgba(226, 232, 240, 0.72)"
          hoverFill="rgba(37, 99, 235, 0.05)"
          hoverBorder="rgba(37, 99, 235, 0.2)"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 80% 70% at 50% 45%, rgba(248,250,252,0.72) 15%, rgba(248,250,252,0.96) 100%)',
          }}
        />
      </div>

      {/* Consistent Unified Header aligned to site grid */}
      <header className="relative z-10 w-full border-b border-slate-200/70 bg-white/80 backdrop-blur-md">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 py-3.5 sm:py-4 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg p-1 -ml-1"
          >
            <Logo size="md" variant="light" />
          </Link>

          {headerAction ?? (
            <Button
              href={backHref}
              variant="ghost"
              size="sm"
              icon={<ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
              className="flex-row-reverse whitespace-nowrap shrink-0"
            >
              {backLabel}
            </Button>
          )}
        </div>
      </header>

      <div className="relative z-10 flex-1 flex items-center py-10 sm:py-16">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 w-full">
          {aside ? (
            <div className="max-w-[1360px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              <div className="hidden lg:block lg:col-span-6">{aside}</div>
              <div className="lg:col-span-6 w-full max-w-lg mx-auto lg:ml-auto lg:mr-0">
                <SpotlightCard className="p-6 sm:p-9 lg:p-10">
                  <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 border border-slate-200/80 px-3 py-1 text-xs font-medium text-slate-700 mb-6">
                    <PiShieldCheckDuotone className="w-3.5 h-3.5 text-blue-600 shrink-0" aria-hidden="true" />
                    <DecryptedText text={securityLabel} speed={34} maxIterations={10} />
                  </div>
                  {children}
                </SpotlightCard>
              </div>
            </div>
          ) : (
            <div className="max-w-md mx-auto">
              <SpotlightCard className="p-6 sm:p-9">
                <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 border border-slate-200/80 px-3 py-1 text-xs font-medium text-slate-700 mb-6">
                  <PiShieldCheckDuotone className="w-3.5 h-3.5 text-blue-600 shrink-0" aria-hidden="true" />
                  <DecryptedText text={securityLabel} speed={34} maxIterations={10} />
                </div>
                {children}
              </SpotlightCard>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
