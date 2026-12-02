import MediaBackdrop from '../MediaBackdrop';
import { COMPANY_INFO, MEDIA_ASSETS } from '../../data/companyData';

export default function WhoWeAreSection() {
  return (
    <section
      id="about"
      className="relative border-t border-slate-800/70 bg-[#040814] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
          {/* Left Narrative */}
          <div className="gs-reveal lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
                Who We Are
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl lg:text-5xl">
                Your Trusted Logistics Partner Worldwide.
              </h2>
            </div>

            <p className="text-base leading-relaxed text-slate-300 sm:text-lg">
              <strong className="font-semibold text-slate-100">{COMPANY_INFO.name}</strong> is a
              logistics and customs clearance enterprise headquartered in George Town, Chennai,
              Tamil Nadu, India. Positioned near Chennai&apos;s primary maritime gateway, our team
              supports importers, exporters, and commercial enterprises with structured cargo
              clearance and coordination.
            </p>

            <p className="text-base leading-relaxed text-slate-400">
              Guided by our core philosophy —{' '}
              <span className="text-cyan-300 font-medium">{COMPANY_INFO.tagline}</span> and{' '}
              <span className="text-slate-200 font-medium">{COMPANY_INFO.slogan}</span> — we focus
              on clear communication, partner-led accountability, and organized documentation from
              port arrival to final dispatch.
            </p>

            {/* Structured Space for Verified Company Profile Details */}
            <div className="mt-2 rounded-xl border border-slate-800/90 bg-[#081022]/80 p-5 space-y-1.5">
              <p className="text-xs font-medium tracking-wide text-cyan-400">
                Company Profile Details
              </p>
              <p className="text-sm leading-relaxed text-slate-400">
                Additional verified corporate background, operational milestones, and registration
                credentials can be added here upon company confirmation.
              </p>
            </div>
          </div>

          {/* Right Large Port Photography with Scroll Zoom */}
          <div className="gs-reveal lg:col-span-6">
            <div className="relative h-full min-h-[380px] lg:min-h-[480px] overflow-hidden rounded-2xl border border-slate-800/80">
              <div className="gs-parallax-media h-full w-full">
                <MediaBackdrop
                  src={MEDIA_ASSETS.aboutPort}
                  alt="Aerial view of international container port terminal with gantry cranes and cargo berths"
                  className="h-full w-full"
                  scrimClassName="bg-gradient-to-t from-[#040814]/90 via-[#040814]/25 to-transparent"
                />
              </div>
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                <p className="text-xs font-medium tracking-wider text-cyan-300">
                  {COMPANY_INFO.name}
                </p>
                <p className="mt-1 font-display text-xl font-semibold text-slate-50">
                  {COMPANY_INFO.brandMessage}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
