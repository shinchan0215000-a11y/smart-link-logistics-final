import GlobalEarthCanvas from '../three/GlobalEarthCanvas';
import { COMPANY_INFO } from '../../data/companyData';

interface GlobalLogisticsSectionProps {
  scrollProgressRef: React.MutableRefObject<number>;
}

export default function GlobalLogisticsSection({
  scrollProgressRef,
}: GlobalLogisticsSectionProps) {
  return (
    <section
      id="global-logistics"
      className="relative overflow-hidden border-t border-slate-800/70 bg-[#040814] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Narrative */}
          <div className="gs-reveal lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
                Global Presence
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl lg:text-5xl">
                Connecting Markets. Across the Globe.
              </h2>
            </div>

            <p className="text-base leading-relaxed text-slate-300">
              From our Head Office in Chennai, Tamil Nadu, {COMPANY_INFO.name} supports businesses
              moving cargo across international maritime and air trade corridors.
            </p>

            <p className="text-sm leading-relaxed text-slate-400 sm:text-base">
              Interact with the globe to explore global shipping lanes radiating from South Asia
              to major international commercial gateways.
            </p>

            <div className="border-t border-slate-800/80 pt-5 space-y-2 text-xs text-slate-400">
              <p className="font-medium text-cyan-300">{COMPANY_INFO.tagline}</p>
              <p>Drag to rotate · Scroll page for dynamic camera perspective</p>
            </div>
          </div>

          {/* Right Interactive 3D Earth Viewport */}
          <div className="lg:col-span-7">
            <div className="relative h-[420px] sm:h-[500px] lg:h-[540px] w-full overflow-hidden rounded-2xl border border-slate-800/80 bg-[#030712]">
              <GlobalEarthCanvas scrollProgressRef={scrollProgressRef} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
