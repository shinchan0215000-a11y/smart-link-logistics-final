import MediaBackdrop from '../MediaBackdrop';
import { COMPANY_INFO, MEDIA_ASSETS } from '../../data/companyData';

export default function ValueAddedSection() {
  return (
    <section
      id="value-added"
      className="relative border-t border-slate-800/70 bg-[#050a18] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
          {/* Left Warehouse Visual */}
          <div className="gs-reveal lg:col-span-6">
            <div className="relative h-full min-h-[360px] lg:min-h-[440px] overflow-hidden rounded-2xl border border-slate-800/80">
              <div className="gs-parallax-media h-full w-full">
                <MediaBackdrop
                  src={MEDIA_ASSETS.sectionValueAdded}
                  alt="Modern high-bay logistics and cargo storage warehouse interior"
                  className="h-full w-full"
                  scrimClassName="bg-gradient-to-t from-[#050a18]/85 via-[#050a18]/25 to-transparent"
                />
              </div>
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                <p className="text-xs font-medium tracking-wider text-cyan-300">
                  Complementary Support
                </p>
                <p className="mt-1 font-display text-xl font-semibold text-slate-50">
                  Other Value-added Services
                </p>
              </div>
            </div>
          </div>

          {/* Right Verified Details Placeholder Section */}
          <div className="gs-reveal lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
                Supporting Logistics
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
                Other Value-added Services
              </h2>
            </div>

            <p className="text-base leading-relaxed text-slate-300">
              Alongside core import, export, and re-export customs clearance,{' '}
              {COMPANY_INFO.name} structures supplementary service support around verified client
              shipment needs.
            </p>

            <div className="grid grid-cols-1 gap-4 pt-2">
              <div className="rounded-xl border border-dashed border-slate-700/90 bg-[#081022]/80 p-6 space-y-2">
                <p className="text-xs font-semibold tracking-wide text-cyan-400">
                  Verified Service Slot 01
                </p>
                <h3 className="font-display text-lg font-semibold text-slate-100">
                  [Value-Added Service Details — Pending Confirmation]
                </h3>
                <p className="text-sm leading-relaxed text-slate-400">
                  Reserved space for verified value-added logistics offerings confirmed by{' '}
                  {COMPANY_INFO.name}.
                </p>
              </div>

              <div className="rounded-xl border border-dashed border-slate-700/90 bg-[#081022]/80 p-6 space-y-2">
                <p className="text-xs font-semibold tracking-wide text-cyan-400">
                  Verified Service Slot 02
                </p>
                <h3 className="font-display text-lg font-semibold text-slate-100">
                  [Additional Support Capabilities — Pending Confirmation]
                </h3>
                <p className="text-sm leading-relaxed text-slate-400">
                  Reserved space for verified operational scope, storage, or ancillary handling
                  services.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
