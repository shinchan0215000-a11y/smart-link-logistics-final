import { useState } from 'react';
import { FileText } from 'lucide-react';
import MediaBackdrop from '../MediaBackdrop';
import { COMPANY_INFO, MEDIA_ASSETS } from '../../data/companyData';

export default function DocumentsSection() {
  const [category, setCategory] = useState<'imports' | 'exports'>('imports');

  return (
    <section
      id="documents"
      className="relative border-t border-slate-800/70 bg-[#040814] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
          {/* Left Shipping Documents Photography */}
          <div className="gs-reveal lg:col-span-6">
            <div className="relative h-full min-h-[360px] lg:min-h-[460px] overflow-hidden rounded-2xl border border-slate-800/80">
              <div className="gs-parallax-media h-full w-full">
                <MediaBackdrop
                  src={MEDIA_ASSETS.sectionDocuments}
                  alt="Customs compliance desk with shipping manifests overlooking a lit container port"
                  className="h-full w-full"
                  scrimClassName="bg-gradient-to-t from-[#040814]/88 via-[#040814]/25 to-transparent"
                />
              </div>
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                <p className="text-xs font-medium tracking-wider text-cyan-300">
                  Shipment Documentation
                </p>
                <p className="mt-1 font-display text-xl font-semibold text-slate-50">
                  Documents Required for Customs Clearance
                </p>
              </div>
            </div>
          </div>

          {/* Right Documentation Framework & Verified Details Space */}
          <div className="gs-reveal lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
                Documentation
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
                Documents Required for Customs Clearance
              </h2>
              <p className="text-base leading-relaxed text-slate-300">
                Required documentation varies by cargo classification, shipment mode, and trade
                lane. Contact {COMPANY_INFO.name} prior to dispatch for an exact consignment-specific
                document checklist.
              </p>
            </div>

            {/* Category Selector */}
            <div
              role="tablist"
              aria-label="Document checklist category"
              className="inline-flex max-w-full flex-wrap self-start items-center gap-1 rounded-xl border border-slate-800 bg-[#081022] p-1"
            >
              <button
                id="tab-docs-imports"
                type="button"
                role="tab"
                aria-selected={category === 'imports'}
                aria-controls="panel-docs-list"
                onClick={() => setCategory('imports')}
                className={`rounded-lg px-3 py-2 sm:px-4 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  category === 'imports'
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-300 hover:text-slate-50'
                }`}
              >
                Import Documentation
              </button>
              <button
                id="tab-docs-exports"
                type="button"
                role="tab"
                aria-selected={category === 'exports'}
                aria-controls="panel-docs-list"
                onClick={() => setCategory('exports')}
                className={`rounded-lg px-3 py-2 sm:px-4 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  category === 'exports'
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-300 hover:text-slate-50'
                }`}
              >
                Export &amp; Re-export Documentation
              </button>
            </div>

            {/* Factual Placeholder Slots */}
            <div
              id="panel-docs-list"
              role="tabpanel"
              aria-labelledby={category === 'imports' ? 'tab-docs-imports' : 'tab-docs-exports'}
              className="space-y-3.5"
            >
              {[
                {
                  slot: '01',
                  label:
                    category === 'imports'
                      ? 'Core Commercial & Transport Records (Placeholder)'
                      : 'Outbound Commercial & Dispatch Records (Placeholder)',
                  note:
                    category === 'imports'
                      ? '[Verified import documentation requirements from SMART LINK LOGISTICS to be listed here.]'
                      : '[Verified export and re-export documentation requirements from SMART LINK LOGISTICS to be listed here.]',
                },
                {
                  slot: '02',
                  label:
                    category === 'imports'
                      ? 'Importer Registration & Authorization Forms (Placeholder)'
                      : 'Exporter Authorization & Compliance Forms (Placeholder)',
                  note:
                    'Specific statutory and port-specific forms are confirmed directly by our Chennai desk per shipment.',
                },
              ].map((item) => (
                <div
                  key={item.slot}
                  className="flex items-start gap-4 rounded-xl border border-dashed border-slate-700/90 bg-[#081022]/80 p-5"
                >
                  <FileText className="mt-0.5 h-5 w-5 shrink-0 text-cyan-400" />
                  <div className="space-y-1">
                    <p className="font-display text-base font-semibold text-slate-100">
                      {item.label}
                    </p>
                    <p className="text-sm leading-relaxed text-slate-400">{item.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
