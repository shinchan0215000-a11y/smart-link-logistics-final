import { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, Play, X } from 'lucide-react';
import AmbientVideoBackdrop from '../AmbientVideoBackdrop';
import LogisticsFleet3D from '../three/LogisticsFleet3D';
import { COMPANY_INFO, MEDIA_ASSETS } from '../../data/companyData';

export default function HeroSection() {
  const [journeyOpen, setJourneyOpen] = useState(false);

  useEffect(() => {
    if (!journeyOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setJourneyOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [journeyOpen]);

  const scrollTo = (id: string) => {
    document.querySelector(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="home"
      className="relative flex min-h-screen w-full items-center overflow-hidden bg-[#040814] pt-24 pb-24 sm:pb-28"
    >
      {/* Full-Screen Container Port, Cargo Ship, Cranes & Sky Backdrop */}
      <div className="hero-bg-parallax absolute inset-0">
        <AmbientVideoBackdrop
          imageSrc={MEDIA_ASSETS.heroPort}
          imageAlt="International container port with docked cargo ship, gantry cranes, and cargo aircraft in twilight sky"
          animateMotion={true}
          className="h-full w-full"
          scrimClassName="bg-gradient-to-r from-[#040814]/94 via-[#040814]/72 to-[#040814]/35"
        />
      </div>

      {/* Bottom Transition Gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#040814] to-transparent"
      />

      {/* Foreground Content */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-6">
        <div className="max-w-3xl space-y-6">
          <div className="hero-stagger flex flex-wrap items-center gap-2.5 text-xs font-medium tracking-wider text-cyan-400">
            <span>{COMPANY_INFO.name}</span>
            <span aria-hidden="true" className="text-slate-500">·</span>
            <span className="text-slate-200">{COMPANY_INFO.tagline}</span>
          </div>

          <h1 className="hero-stagger font-display text-[clamp(2.5rem,5.2vw,4.6rem)] font-bold leading-[1.06] tracking-tight text-slate-50">
            {COMPANY_INFO.brandMessage}
          </h1>

          <p className="hero-stagger text-lg font-medium text-cyan-300 sm:text-xl">
            {COMPANY_INFO.slogan}
          </p>

          <p className="hero-stagger max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Headquartered in Chennai, India, delivering dependable customs clearance and
            international freight coordination for global trade.
          </p>

          {/* Action Buttons */}
          <div className="hero-stagger flex flex-wrap items-center gap-4 pt-3">
            <button
              type="button"
              onClick={() => scrollTo('#services')}
              className="inline-flex items-center gap-2.5 rounded-lg bg-cyan-500 px-6 py-3.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
            >
              <span>Explore Our Services</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => scrollTo('#contact')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-600/80 bg-[#081022]/80 px-6 py-3.5 text-sm font-medium text-slate-100 hover:border-cyan-400 hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Contact Us</span>
            </button>

            <button
              type="button"
              onClick={() => setJourneyOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-cyan-500/35 bg-cyan-950/30 px-5 py-3.5 text-sm font-medium text-cyan-300 hover:border-cyan-400 hover:bg-cyan-950/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Watch Our Journey</span>
            </button>
          </div>
        </div>
      </div>

      {/* Subtle Scroll Indicator */}
      <button
        type="button"
        onClick={() => scrollTo('#about')}
        aria-label="Scroll to Who We Are section"
        className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 inline-flex flex-col items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-cyan-300 transition-colors cursor-pointer"
      >
        <span>Scroll to explore</span>
        <ArrowDown className="h-4 w-4" />
      </button>

      {/* Interactive "Watch Our Journey" 3D Showcase Modal */}
      {journeyOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="SMART LINK LOGISTICS Interactive 3D Fleet Journey"
          onClick={(e) => {
            if (e.target === e.currentTarget) setJourneyOpen(false);
          }}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4 sm:p-6"
        >
          <div className="relative max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-slate-700/80 bg-[#040814] p-5 sm:p-7 shadow-2xl">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium tracking-wider text-cyan-400">
                  {COMPANY_INFO.name} · {COMPANY_INFO.tagline}
                </p>
                <h2 className="font-display text-xl font-bold text-slate-50 sm:text-2xl">
                  Interactive Logistics Fleet &amp; Container Inspection
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setJourneyOpen(false)}
                aria-label="Close journey viewer"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 text-slate-300 hover:border-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <LogisticsFleet3D />
          </div>
        </div>
      )}
    </section>
  );
}
