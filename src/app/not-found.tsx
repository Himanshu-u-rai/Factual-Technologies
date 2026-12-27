import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import {
  PiBookOpenTextDuotone,
  PiCpuDuotone,
  PiHardDrivesDuotone,
  PiStackDuotone,
  PiWarningCircleDuotone,
} from 'react-icons/pi';
import Button from '@/components/ui/Button';
import DecryptedText from '@/components/ui/DecryptedText';
import ShapeGrid from '@/components/ui/ShapeGrid';
import SpotlightCard from '@/components/ui/SpotlightCard';

const RECOVERY_ROUTES = [
  {
    href: '/services',
    title: 'Engineering Services',
    summary: 'Full-stack TypeScript platforms, cloud architecture, and internal AI workflows.',
    Icon: PiStackDuotone,
  },
  {
    href: '/work',
    title: 'Selected Case Studies',
    summary: 'Verified production deliveries across regulated knowledge systems and cloud migrations.',
    Icon: PiCpuDuotone,
  },
  {
    href: '/products',
    title: 'In-House Products',
    summary: 'Focused vertical ERP and POS systems operating across freight, retail, and hospitality.',
    Icon: PiHardDrivesDuotone,
  },
  {
    href: '/blog',
    title: 'Engineering Blog',
    summary: 'Architecture notes and practical blueprints written directly by our senior engineers.',
    Icon: PiBookOpenTextDuotone,
  },
] as const;

/** Custom branded 404 Not Found experience backed by ReactBits ShapeGrid, DecryptedText, and SpotlightCard. */
export default function NotFoundPage() {
  return (
    <div className="relative min-h-[calc(100vh-140px)] flex flex-col justify-center bg-white text-slate-950 overflow-hidden">
      {/* Subtle Architectural Grid Canvas */}
      <div className="absolute inset-0 z-0 opacity-85" aria-hidden="true">
        <ShapeGrid
          cellSize={48}
          lineColor="rgba(226, 232, 240, 0.72)"
          hoverFill="rgba(37, 99, 235, 0.06)"
          hoverBorder="rgba(37, 99, 235, 0.25)"
          shape="cross"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 74% 68% at 50% 42%, rgba(255,255,255,0.94) 18%, rgba(255,255,255,0.5) 72%, rgba(255,255,255,0.96) 100%)',
          }}
        />
      </div>

      <section
        aria-labelledby="not-found-title"
        className="relative z-10 max-w-[1360px] mx-auto w-full px-6 sm:px-10 lg:px-12 pt-28 pb-24 sm:pt-36 sm:pb-32"
      >
        <div className="max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-950 text-white px-3.5 py-1.5 text-xs font-medium shadow-xs">
            <PiWarningCircleDuotone className="w-4 h-4 text-blue-400 shrink-0" aria-hidden="true" />
            <DecryptedText text="404 · Page not found" className="tracking-[0.01em]" />
          </div>

          <h1
            id="not-found-title"
            className="font-display text-4xl sm:text-5xl lg:text-[56px] font-semibold tracking-tight text-slate-950 leading-[1.08] [text-wrap:balance]"
          >
            This page moved or <span className="text-blue-600">does not exist.</span>
          </h1>

          <p className="font-sans text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed [text-wrap:pretty]">
            Check the URL for typos, return to the homepage, or jump straight to one of our core engineering destinations below.
          </p>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
            <Button
              href="/"
              variant="primary"
              size="lg"
              className="w-full sm:w-auto"
              icon={<ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />}
            >
              Back to Home
            </Button>
            <Button
              href="/contact"
              variant="outline"
              size="lg"
              className="w-full sm:w-auto"
            >
              Talk to an engineer
            </Button>
          </div>
        </div>

        {/* Recovery Destinations Grid */}
        <div className="mt-12 sm:mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {RECOVERY_ROUTES.map((item) => {
            const Icon = item.Icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 rounded-2xl sm:rounded-[24px]"
              >
                <SpotlightCard className="h-full p-6 hover:border-blue-300 transition-[border-color,transform] duration-200 group-hover:-translate-y-0.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50/90 border border-blue-200/70 text-blue-600 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <ArrowUpRight
                      className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-[color,transform] duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                  <h2 className="mt-5 font-display text-lg font-semibold tracking-tight text-slate-950 group-hover:text-blue-700 transition-colors">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {item.summary}
                  </p>
                </SpotlightCard>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
