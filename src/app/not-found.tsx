import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Button from '@/components/ui/Button';

const RECOVERY_ROUTES = [
  { href: '/services', title: 'Services', summary: 'Websites, software, SaaS, AI, and cloud.' },
  { href: '/work', title: 'Work', summary: 'Architecture breakdowns and case studies.' },
  { href: '/products', title: 'Products', summary: 'SancharOne, JewelFlows, and RestroOne.' },
  { href: '/blog', title: 'Blog', summary: 'Engineering notes and guides.' },
] as const;

export default function NotFoundPage() {
  return (
    <div className="min-h-[80svh] w-full bg-white text-slate-950 flex flex-col">
      <section
        aria-labelledby="not-found-title"
        className="max-w-[1360px] w-full mx-auto px-6 sm:px-10 lg:px-12 pt-28 pb-14 sm:pt-36 sm:pb-20"
      >
        <div className="space-y-5 max-w-4xl">
          <p className="text-xs sm:text-sm font-mono text-blue-700">404 · Page not found</p>
          <h1
            id="not-found-title"
            className="font-display text-5xl sm:text-6xl lg:text-8xl font-semibold tracking-tight text-slate-950 leading-[0.98] [text-wrap:balance]"
          >
            This page moved or does not exist.
          </h1>
          <p className="text-lg sm:text-xl text-slate-600 max-w-2xl leading-relaxed">
            Check the URL for typos, return home, or jump to a section below.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button
              href="/"
              variant="primary"
              size="lg"
              icon={<ArrowRight className="w-4 h-4" aria-hidden="true" />}
            >
              Back to Home
            </Button>
            <Button href="/contact" variant="outline" size="lg">
              Talk to an engineer
            </Button>
          </div>
        </div>
      </section>

      <section className="flex-1 w-full bg-slate-950 text-white py-12 sm:py-16">
        <div className="max-w-[1360px] w-full mx-auto px-6 sm:px-10 lg:px-12">
          <div className="divide-y divide-white/12 border-y border-white/12">
            {RECOVERY_ROUTES.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-8 items-baseline hover:bg-white/[0.02] -mx-4 px-4 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <span className="sm:col-span-4 font-display text-xl sm:text-2xl font-medium text-white group-hover:text-blue-400 transition-colors">
                  {item.title}
                </span>
                <span className="sm:col-span-7 text-sm sm:text-base text-slate-400">
                  {item.summary}
                </span>
                <ArrowUpRight
                  className="hidden sm:block sm:justify-self-end w-5 h-5 text-slate-500 group-hover:text-white shrink-0"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
