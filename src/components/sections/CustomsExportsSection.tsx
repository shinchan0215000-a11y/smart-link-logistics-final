import MediaBackdrop from '../MediaBackdrop';
import { COMPANY_INFO, MEDIA_ASSETS } from '../../data/companyData';

export default function CustomsExportsSection() {
  return (
    <section
      id="customs-exports"
      className="relative border-t border-slate-800/70 bg-[#050a18] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
          {/* Left Factual Overview & Verified Details Space */}
          <div className="gs-reveal lg:col-span-6 flex flex-col justify-center space-y-6 order-2 lg:order-1">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
                Outbound &amp; Return Movements
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
                Customs Clearance Exports &amp; Re-exports
              </h2>
            </div>

            <p className="text-base leading-relaxed text-slate-300">
              Dedicated customs coordination supporting outbound commercial exports as well as
              re-export consignments aligned with vessel and air departure timelines.
            </p>

            <div className="space-y-4 border-t border-slate-800/80 pt-6">
              <div className="rounded-xl border border-slate-800/90 bg-[#081022] p-5 space-y-1.5">
                <h3 className="font-display text-base font-semibold text-slate-100">
                  Export &amp; Re-export Coordination
                </h3>
                <p className="text-sm leading-relaxed text-slate-400">
                  Structured handling of outbound shipment records and port handoff communication
                  to keep export schedules aligned.
                </p>
              </div>

              <div className="rounded-xl border border-dashed border-slate-700/90 bg-[#081022]/60 p-5 space-y-1.5">
                <p className="text-xs font-semibold tracking-wide text-cyan-400">
                  Verified Export &amp; Re-export Details Placeholder
                </p>
                <p className="text-sm leading-relaxed text-slate-400">
                  [Reserved space for verified export and re-export customs workflows and
                  company-approved scope details from {COMPANY_INFO.name}.]
                </p>
              </div>
            </div>
          </div>

          {/* Right Vessel Loading Photography */}
          <div className="gs-reveal lg:col-span-6 order-1 lg:order-2">
            <div className="relative h-full min-h-[360px] lg:min-h-[440px] overflow-hidden rounded-2xl border border-slate-800/80">
              <div className="gs-parallax-media h-full w-full">
                <MediaBackdrop
                  src={MEDIA_ASSETS.sectionExports}
                  alt="Quay crane loading export shipping containers onto a moored cargo vessel"
                  className="h-full w-full"
                  scrimClassName="bg-gradient-to-t from-[#050a18]/85 via-[#050a18]/20 to-transparent"
                />
              </div>
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                <p className="text-xs font-medium tracking-wider text-cyan-300">
                  Export Operations
                </p>
                <p className="mt-1 font-display text-xl font-semibold text-slate-50">
                  Customs Clearance Exports &amp; Re-exports
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
