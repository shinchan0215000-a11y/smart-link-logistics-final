import { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, Send, User } from 'lucide-react';
import { COMPANY_INFO, SERVICE_CARDS } from '../../data/companyData';
import { supabase } from '../../lib/supabase';

const SERVICE_OPTIONS = [
  ...SERVICE_CARDS.map((card) => card.title),
  'General Logistics Inquiry',
];

interface FormState {
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
}

const INITIAL_FORM: FormState = {
  name: '',
  email: '',
  phone: '',
  service: SERVICE_OPTIONS[0],
  message: '',
};

export default function ContactSection() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedDetails, setSubmittedDetails] = useState<FormState | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    const payload: FormState = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      service: form.service.trim(),
      message: form.message.trim(),
    };

    if (!payload.name || !payload.email || !payload.phone || !payload.service || !payload.message) {
      setError('Please fill in your name, email, phone number, service, and message.');
      return;
    }

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email);
    if (!emailOk) {
      setError('Please enter a valid email address.');
      return;
    }

    if (!/^[+\d\s()-]{7,20}$/.test(payload.phone)) {
      setError('Please enter a valid phone number.');
      return;
    }

    setSubmitting(true);
    try {
      if (supabase) {
        const { error: insertError } = await supabase.from('inquiries').insert([payload]);
        if (insertError) {
          throw new Error(insertError.message || 'Unable to submit inquiry to Supabase.');
        }
      } else {
        const res = await fetch('/api/inquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        if (!res.ok) {
          throw new Error(
            body.error ||
              'Supabase is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
          );
        }
      }

      setSubmittedDetails(payload);
      setForm(INITIAL_FORM);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to submit your inquiry right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative border-t border-slate-800/70 bg-[#050a18] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Office & Partner Information */}
          <div className="gs-reveal lg:col-span-5 space-y-8">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
                Office &amp; Contact
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
                {COMPANY_INFO.name}
              </h2>
              <p className="text-base leading-relaxed text-slate-400">
                Connect with our Head Office in Chennai or reach our partners directly for
                customs clearance and logistics inquiries.
              </p>
            </div>

            {/* Head Office Card */}
            <div className="rounded-2xl border border-slate-800/80 bg-[#081022] p-6 space-y-4 text-sm text-slate-300">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                {COMPANY_INFO.headOffice.label}
              </h3>

              <div className="flex items-start gap-3">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-cyan-400" />
                <address className="not-italic leading-relaxed">
                  {COMPANY_INFO.headOffice.building},<br />
                  {COMPANY_INFO.headOffice.street},<br />
                  {COMPANY_INFO.headOffice.locality},<br />
                  {COMPANY_INFO.headOffice.stateCountry}.
                </address>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-cyan-400" />
                <a
                  href={COMPANY_INFO.headOffice.telHref}
                  className="font-mono-tabular text-slate-100 hover:text-cyan-300 transition-colors"
                >
                  {COMPANY_INFO.headOffice.phone}
                </a>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-cyan-400" />
                <a
                  href={`mailto:${COMPANY_INFO.headOffice.email}`}
                  className="text-slate-100 hover:text-cyan-300 transition-colors"
                >
                  {COMPANY_INFO.headOffice.email}
                </a>
              </div>
            </div>

            {/* Partners */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Partners
              </h3>
              {COMPANY_INFO.partners.map((partner) => (
                <div
                  key={partner.name}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 rounded-xl border border-slate-800/80 bg-[#081022] p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-400">
                      <User className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-display text-base font-semibold text-slate-100">
                        {partner.name}
                      </p>
                      <p className="text-xs text-slate-400">{partner.role}</p>
                    </div>
                  </div>
                  <a
                    href={partner.telHref}
                    className="inline-flex self-start sm:self-auto items-center gap-2 rounded-lg border border-slate-700/80 px-3 py-2 font-mono-tabular text-xs font-medium text-cyan-300 hover:border-cyan-400 hover:bg-cyan-500/10 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>{partner.phone}</span>
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Right Contact Form (Name, Email, Phone Number, Message) */}
          <div className="gs-reveal lg:col-span-7">
            <div className="rounded-2xl border border-slate-800/80 bg-[#081022] p-7 sm:p-10">
              {submittedDetails ? (
                <div className="space-y-6 py-8">
                  <div className="flex items-center gap-3 text-cyan-400">
                    <CheckCircle2 className="h-7 w-7 shrink-0" />
                    <h3 className="font-display text-2xl font-bold text-slate-50">
                      Inquiry Submitted Successfully
                    </h3>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                    Thank you,{' '}
                    <span className="font-semibold text-slate-100">{submittedDetails.name}</span>.
                    Your inquiry regarding{' '}
                    <span className="font-semibold text-cyan-300">{submittedDetails.service}</span>{' '}
                    has been received by {COMPANY_INFO.name}. Our Chennai Head Office team will
                    contact you at{' '}
                    <span className="font-mono-tabular text-slate-100">{submittedDetails.email}</span>{' '}
                    or{' '}
                    <span className="font-mono-tabular text-slate-100">{submittedDetails.phone}</span>.
                  </p>
                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedDetails(null);
                        setError('');
                      }}
                      className="rounded-lg bg-cyan-500 px-5 py-3 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition-colors cursor-pointer"
                    >
                      Submit Another Inquiry
                    </button>
                    <a
                      href={COMPANY_INFO.headOffice.telHref}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-5 py-3 text-xs font-medium text-slate-200 hover:border-cyan-400 transition-colors"
                    >
                      <Phone className="h-3.5 w-3.5 text-cyan-400" />
                      <span>Call {COMPANY_INFO.headOffice.phone}</span>
                    </a>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  <div className="space-y-1">
                    <h3 className="font-display text-2xl font-bold text-slate-50">
                      Get in Touch
                    </h3>
                    <p className="text-xs text-slate-400">
                      Fill in your contact details, service requirement, and shipment inquiry below.
                    </p>
                  </div>

                  {error && (
                    <div
                      id="contact-form-error"
                      role="alert"
                      className="rounded-lg border border-rose-500/40 bg-rose-950/30 px-4 py-3 text-xs font-medium text-rose-200"
                    >
                      {error}
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                      <label htmlFor="contact-name" className="block text-xs font-medium text-slate-300">
                        Name *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        autoComplete="name"
                        required
                        aria-invalid={Boolean(error && !form.name.trim())}
                        aria-describedby={error ? 'contact-form-error' : undefined}
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Your full name"
                        className="w-full rounded-lg border border-slate-700/80 bg-[#040814] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="contact-email" className="block text-xs font-medium text-slate-300">
                        Email *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        autoComplete="email"
                        required
                        aria-invalid={Boolean(error)}
                        aria-describedby={error ? 'contact-form-error' : undefined}
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="name@company.com"
                        className="w-full rounded-lg border border-slate-700/80 bg-[#040814] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="contact-phone" className="block text-xs font-medium text-slate-300">
                        Phone Number *
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        autoComplete="tel"
                        required
                        aria-invalid={Boolean(error)}
                        aria-describedby={error ? 'contact-form-error' : undefined}
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="+91 ..."
                        className="w-full rounded-lg border border-slate-700/80 bg-[#040814] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <label htmlFor="contact-service" className="block text-xs font-medium text-slate-300">
                        Service *
                      </label>
                      <select
                        id="contact-service"
                        required
                        value={form.service}
                        onChange={(e) => setForm({ ...form, service: e.target.value })}
                        className="w-full rounded-lg border border-slate-700/80 bg-[#040814] px-4 py-3 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
                      >
                        {SERVICE_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-message" className="block text-xs font-medium text-slate-300">
                      Message *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      required
                      aria-invalid={Boolean(error && !form.message.trim())}
                      aria-describedby={error ? 'contact-form-error' : undefined}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="How can SMART LINK LOGISTICS assist your shipment?"
                      className="w-full rounded-lg border border-slate-700/80 bg-[#040814] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2.5 rounded-lg bg-cyan-500 px-6 py-3.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    <span>{submitting ? 'Submitting Inquiry...' : 'Submit Inquiry'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
