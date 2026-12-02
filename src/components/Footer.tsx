import { Mail, MapPin, Phone } from 'lucide-react';
import { COMPANY_INFO } from '../data/companyData';

const FOOTER_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About Us', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Customs Clearance Imports', href: '#customs-imports' },
  { label: 'Exports & Re-exports', href: '#customs-exports' },
  { label: 'Global Presence', href: '#global-logistics' },
  { label: 'Value-added Services', href: '#value-added' },
  { label: 'Documents Required', href: '#documents' },
  { label: 'Our Features', href: '#features' },
  { label: 'Clientele', href: '#clientele' },
  { label: 'Contact Us', href: '#contact' },
];

interface FooterProps {
  onNavigateAdmin?: () => void;
}

export default function Footer({ onNavigateAdmin }: FooterProps) {
  const scrollTo = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="border-t border-slate-800/80 bg-[#030610] text-slate-300">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <div className="inline-flex items-center gap-2.5">
              <svg
                aria-hidden="true"
                viewBox="0 0 32 32"
                className="h-7 w-7 shrink-0 text-cyan-400"
                fill="none"
              >
                <rect
                  x="2"
                  y="2"
                  width="28"
                  height="28"
                  rx="6"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeOpacity="0.5"
                />
                <path
                  d="M9 17.5C9 13.9 11.9 11 15.5 11H23M23 14.5C23 18.1 20.1 21 16.5 21H9"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <circle cx="22.5" cy="11" r="2" fill="#38bdf8" />
                <circle cx="9.5" cy="21" r="2" fill="#22d3ee" />
              </svg>
              <h2 className="font-display text-xl font-bold tracking-tight text-slate-50">
                {COMPANY_INFO.name}
              </h2>
            </div>

            <p className="text-sm font-medium text-cyan-400">
              {COMPANY_INFO.tagline}
            </p>
            <p className="text-sm leading-relaxed text-slate-400 max-w-sm">
              {COMPANY_INFO.brandMessage} {COMPANY_INFO.slogan}.
            </p>
          </div>

          {/* Navigation Links */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Navigation
            </h3>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
              {FOOTER_LINKS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={(e) => scrollTo(e, item.href)}
                    className="text-slate-300 hover:text-cyan-300 transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Head Office Contact Details */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {COMPANY_INFO.headOffice.label}
            </h3>

            <div className="flex items-start gap-3 text-sm text-slate-300">
              <MapPin className="mt-1 h-4 w-4 shrink-0 text-cyan-400" />
              <address className="not-italic leading-relaxed">
                {COMPANY_INFO.headOffice.building},<br />
                {COMPANY_INFO.headOffice.street},<br />
                {COMPANY_INFO.headOffice.locality},<br />
                {COMPANY_INFO.headOffice.stateCountry}.
              </address>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <Phone className="h-4 w-4 shrink-0 text-cyan-400" />
              <a
                href={COMPANY_INFO.headOffice.telHref}
                className="font-mono-tabular text-slate-200 hover:text-cyan-300 transition-colors"
              >
                {COMPANY_INFO.headOffice.phone}
              </a>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <Mail className="h-4 w-4 shrink-0 text-cyan-400" />
              <a
                href={`mailto:${COMPANY_INFO.headOffice.email}`}
                className="text-slate-200 hover:text-cyan-300 transition-colors"
              >
                {COMPANY_INFO.headOffice.email}
              </a>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-slate-800/80 pt-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {COMPANY_INFO.name}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <p>{COMPANY_INFO.headOffice.locality}, {COMPANY_INFO.headOffice.stateCountry}</p>
            <a
              href="/admin"
              onClick={(e) => {
                if (onNavigateAdmin) {
                  e.preventDefault();
                  onNavigateAdmin();
                }
              }}
              className="text-slate-400 hover:text-cyan-300 transition-colors"
            >
              Admin Portal
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
