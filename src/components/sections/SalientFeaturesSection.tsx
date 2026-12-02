import { Compass, FileCheck2, Globe2, Users } from 'lucide-react';
import { COMPANY_INFO, SALIENT_FEATURES_LIST } from '../../data/companyData';

const FEATURE_ICONS = [Users, Globe2, FileCheck2, Compass];

export default function SalientFeaturesSection() {
  return (
    <section
      id="features"
      className="relative border-t border-slate-800/70 bg-[#050a18] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 space-y-14">
        <div className="gs-reveal max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
            Our Features
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl lg:text-5xl">
            Salient Features
          </h2>
          <p className="text-base leading-relaxed text-slate-400">
            Built around direct partner communication, organized paperwork review, and cohesive
            logistics support from {COMPANY_INFO.name}.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {SALIENT_FEATURES_LIST.map((feature, idx) => {
            const Icon = FEATURE_ICONS[idx % FEATURE_ICONS.length];
            return (
              <div
                key={feature.id}
                className="gs-reveal flex items-start gap-5 rounded-2xl border border-slate-800/80 bg-[#081022] p-7 transition-colors hover:border-cyan-500/40"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-display text-xl font-semibold text-slate-50">
                    {feature.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-400 sm:text-base">
                    {feature.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
