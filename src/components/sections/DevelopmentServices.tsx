import Link from "next/link";
import { DEVELOPMENT_SERVICE_SLUGS, SERVICE_PILLARS } from "@/lib/seo-pillars";

/** Plain, crawlable service links also available before carousel interaction or hydration. */
export default function DevelopmentServices() {
  const services = SERVICE_PILLARS.filter((service) => DEVELOPMENT_SERVICE_SLUGS.some((slug) => slug === service.slug));
  return (
    <section aria-labelledby="development-services-title" className="py-16 sm:py-20 border-b border-slate-200/70 bg-white">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <h2 id="development-services-title" className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">Website, software and SaaS development</h2>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600">Explore the right starting point for your business: a website, software for your operations, or a subscription product for your customers.</p>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {services.map((service) => (
            <article key={service.slug} className="border-t border-slate-200 pt-6">
              <h3 className="font-display text-xl font-bold text-slate-950"><Link className="underline underline-offset-4 decoration-slate-300 hover:decoration-slate-900" href={`/services/${service.slug}`}>{service.title}</Link></h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{service.seoDescription}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
