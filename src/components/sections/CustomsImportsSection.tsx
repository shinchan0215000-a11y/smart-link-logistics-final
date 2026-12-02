import MediaBackdrop from '../MediaBackdrop';
import { COMPANY_INFO, MEDIA_ASSETS } from '../../data/companyData';

export default function CustomsImportsSection() {
  return (
    <section
      id="customs-imports"
      className="relative border-t border-slate-800/70 bg-[#040814] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
          {/* Left Cargo Inspection Photography */}
          <div className="gs-reveal lg:col-span-6">
            <div className="relative h-full min-h-[360px] lg:min-h-[440px] overflow-hidden rounded-2xl border border-slate-800/80">
              <div className="gs-parallax-media h-full w-full">
                <MediaBackdrop
                  src={MEDIA_ASSETS.sectionImports}
                  alt="Import cargo inspection inside a maritime customs examination bay"
                  className="h-full w-full"
                  scrimClassName="bg-gradient-to-t from-[#040814]/85 via-[#040814]/20 to-transparent"
                />
              </div>
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                <p className="text-xs font-medium tracking-wider text-cyan-300">
                  Import Operations
                </p>
                <p className="mt-1 font-display text-xl font-semibold text-slate-50">
                  Customs Clearance Imports
                </p>
              </div>
            </div>
          </div>

          {/* Right Factual Overview & Verified Details Space */}
          <div className="gs-reveal lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
                Customs Clearance
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
                Customs Clearance Imports
              </h2>
            </div>

            <p className="text-base leading-relaxed text-slate-300">
              {COMPANY_INFO.name} coordinates import customs clearance from our Chennai Head Office
              to assist businesses receiving international consignments smoothly and on schedule.
            </p>

            <div className="space-y-4 border-t border-slate-800/80 pt-6">
              <div className="rounded-xl border border-slate-800/90 bg-[#081022] p-5 space-y-1.5">
                <h3 className="font-display text-base font-semibold text-slate-100">
                  Document Preparation &amp; Coordination
                </h3>
                <p className="text-sm leading-relaxed text-slate-400">
                  Reviewing commercial and transport documentation submitted by clients ahead of
                  cargo arrival and coordinating clearance communication.
                </p>
              </div>

              <div className="rounded-xl border border-dashed border-slate-700/90 bg-[#081022]/60 p-5 space-y-1.5">
                <p className="text-xs font-semibold tracking-wide text-cyan-400">
                  Verified Import Service Details Placeholder
                </p>
                <p className="text-sm leading-relaxed text-slate-400">
                  [Reserved space for verified company-specific import clearance procedures, port
                  coverage, and operational scope provided by {COMPANY_INFO.name}.]
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
