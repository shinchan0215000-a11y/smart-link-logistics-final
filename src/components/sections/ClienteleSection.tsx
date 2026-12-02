import { Building2 } from 'lucide-react';
import { CLIENTELE_SLOTS, COMPANY_INFO } from '../../data/companyData';

export default function ClienteleSection() {
  return (
    <section
      id="clientele"
      className="relative border-t border-slate-800/70 bg-[#040814] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 space-y-12">
        <div className="gs-reveal flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
              Clientele
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl lg:text-5xl">
              Our Valued Partners &amp; Clients
            </h2>
            <p className="text-base leading-relaxed text-slate-400">
              Verified client names and organization logos for {COMPANY_INFO.name} will be added
              here once authorized for publication.
            </p>
          </div>
          <p className="text-xs font-medium text-slate-400">
            Placeholder slots — pending verified client information
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CLIENTELE_SLOTS.map((item) => (
            <div
              key={item.slot}
              className="gs-reveal flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700/85 bg-[#081022]/70 px-6 py-10 text-center space-y-3"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-800/70 text-slate-400">
                <Building2 className="h-5 w-5" />
              </div>
              <p className="font-mono-tabular text-xs font-medium text-cyan-400">
                CLIENT SLOT {item.slot}
              </p>
              <p className="text-sm font-medium text-slate-300">
                [{item.label}]
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
