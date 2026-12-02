import { ArrowRight } from 'lucide-react';
import MediaBackdrop from '../MediaBackdrop';
import { SERVICE_CARDS } from '../../data/companyData';

export default function ServicesSection() {
  const scrollToTarget = (href: string) => {
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="services"
      className="relative border-t border-slate-800/70 bg-[#050a18] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 space-y-14">
        {/* Section Heading */}
        <div className="gs-reveal flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
              Our Services
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl lg:text-5xl">
              Comprehensive Logistics Solutions.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-400 sm:text-base">
            Focused customs clearance and supporting logistics coordination tailored to international
            import and export operations.
          </p>
        </div>

        {/* 4 Premium Image Service Cards */}
        <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
          {SERVICE_CARDS.map((card) => (
            <article
              key={card.id}
              className="gs-reveal group relative flex flex-col overflow-hidden rounded-2xl border border-slate-800/80 bg-[#081022] transition-all duration-300 hover:-translate-y-1 hover:border-cyan-500/45 focus-within:border-cyan-400"
            >
              <div className="relative h-64 w-full overflow-hidden">
                <MediaBackdrop
                  src={card.image}
                  alt={card.imageAlt}
                  className="h-full w-full"
                  imgClassName="transition-transform duration-700 group-hover:scale-105"
                  scrimClassName="bg-gradient-to-t from-[#081022] via-[#081022]/30 to-transparent"
                />
                <span className="absolute top-4 left-5 font-mono-tabular text-xs font-semibold text-cyan-300">
                  {card.number}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-7 space-y-5">
                <div className="space-y-2.5">
                  <h3 className="font-display text-2xl font-semibold text-slate-50 group-hover:text-cyan-300 transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-400 sm:text-base">
                    {card.description}
                  </p>
                </div>

                <a
                  href={card.targetHref}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToTarget(card.targetHref);
                  }}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-400 hover:text-cyan-300 after:absolute after:inset-0 focus-visible:outline-none"
                >
                  <span>View Section Details</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
