import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Inbox,
  Lock,
  LogOut,
  Mail,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { COMPANY_INFO } from '../../data/companyData';
import type { InquiryRecord } from '../../lib/supabase';

interface AdminStatus {
  configured: boolean;
  mode: 'env' | 'claimed' | 'unclaimed';
  supabaseConfigured: boolean;
}

interface AdminPageProps {
  onNavigateHome: () => void;
}

export default function AdminPage({ onNavigateHome }: AdminPageProps) {
  const [status, setStatus] = useState<AdminStatus | null>(null);
  const [statusError, setStatusError] = useState('');
  const [token, setToken] = useState<string | null>(null);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [loadingInquiries, setLoadingInquiries] = useState(false);
  const [inquiriesError, setInquiriesError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const loadStatus = useCallback(async () => {
    setStatusError('');
    try {
      const res = await fetch('/api/admin/status');
      if (!res.ok) {
        throw new Error('Unable to reach admin status service.');
      }
      const data = (await res.json()) as AdminStatus;
      setStatus(data);
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Unable to check admin configuration.');
    }
  }, []);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  const fetchInquiries = useCallback(async (authToken: string) => {
    setLoadingInquiries(true);
    setInquiriesError('');
    try {
      const res = await fetch('/api/admin/inquiries', {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });
      const body = (await res.json().catch(() => ({}))) as {
        inquiries?: InquiryRecord[];
        error?: string;
      };

      if (res.status === 401) {
        setToken(null);
        setAuthError('Your session expired. Please sign in again.');
        return;
      }

      if (!res.ok) {
        throw new Error(body.error || 'Failed to load inquiries.');
      }

      setInquiries(Array.isArray(body.inquiries) ? body.inquiries : []);
    } catch (err) {
      setInquiriesError(err instanceof Error ? err.message : 'Failed to load inquiries.');
    } finally {
      setLoadingInquiries(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      void fetchInquiries(token);
    }
  }, [token, fetchInquiries]);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthError('');
    if (!password) {
      setAuthError('Please enter the admin password.');
      return;
    }

    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const body = (await res.json().catch(() => ({}))) as { token?: string; error?: string };
      if (!res.ok || !body.token) {
        throw new Error(body.error || 'Authentication failed.');
      }
      setToken(body.token);
      setPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSetup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthError('');
    if (password.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }

    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const body = (await res.json().catch(() => ({}))) as { token?: string; error?: string };
      if (!res.ok || !body.token) {
        throw new Error(body.error || 'Unable to set admin password.');
      }
      setToken(body.token);
      setPassword('');
      setConfirmPassword('');
      void loadStatus();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to set admin password.');
    } finally {
      setAuthLoading(false);
    }
  };

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return inquiries;
    return inquiries.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.service.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
    );
  }, [inquiries, searchQuery]);

  const formatTimestamp = (value?: string) => {
    if (!value) return '—';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-[#040814] text-slate-100">
      {/* Top Bar */}
      <header className="border-b border-slate-800/80 bg-[#040814]/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHome();
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700/80 bg-[#081022] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400 hover:text-cyan-300 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Website</span>
            </a>
            <div className="hidden sm:block">
              <p className="font-display text-sm font-bold tracking-tight text-slate-50">
                {COMPANY_INFO.name}
              </p>
              <p className="text-xs text-cyan-400">Customer Inquiries Portal</p>
            </div>
          </div>

          {token && (
            <button
              type="button"
              onClick={() => {
                setToken(null);
                setInquiries([]);
                setInquiriesError('');
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700/80 bg-[#081022] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-rose-400/70 hover:text-rose-200 transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-12 lg:py-16">
        {!token ? (
          <div className="mx-auto max-w-md rounded-2xl border border-slate-800/80 bg-[#081022] p-8 shadow-2xl space-y-6">
            <div className="space-y-2">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
                {status?.mode === 'unclaimed' ? (
                  <ShieldCheck className="h-5 w-5" />
                ) : (
                  <Lock className="h-5 w-5" />
                )}
              </div>
              <h1 className="font-display text-2xl font-bold text-slate-50">
                {status?.mode === 'unclaimed'
                  ? 'Set Admin Portal Password'
                  : 'Admin Inquiries Sign In'}
              </h1>
              <p className="text-sm leading-relaxed text-slate-400">
                {status?.mode === 'unclaimed'
                  ? 'No ADMIN_PASSWORD secret is configured yet. Create an administrator password to protect access to submitted customer inquiries.'
                  : `Enter your administrator password to view customer inquiries submitted to ${COMPANY_INFO.name}.`}
              </p>
            </div>

            {statusError && (
              <div
                role="alert"
                className="rounded-lg border border-rose-500/40 bg-rose-950/30 px-4 py-3 text-xs font-medium text-rose-200"
              >
                {statusError}
              </div>
            )}

            {authError && (
              <div
                role="alert"
                className="rounded-lg border border-rose-500/40 bg-rose-950/30 px-4 py-3 text-xs font-medium text-rose-200"
              >
                {authError}
              </div>
            )}

            {status === null && !statusError ? (
              <p className="text-xs text-slate-400">Checking admin configuration...</p>
            ) : status?.mode === 'unclaimed' ? (
              <form onSubmit={handleSetup} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="setup-password" className="block text-xs font-medium text-slate-300">
                    Create Admin Password *
                  </label>
                  <input
                    id="setup-password"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-lg border border-slate-700/80 bg-[#040814] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="confirm-password" className="block text-xs font-medium text-slate-300">
                    Confirm Password *
                  </label>
                  <input
                    id="confirm-password"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full rounded-lg border border-slate-700/80 bg-[#040814] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>{authLoading ? 'Saving Password...' : 'Save Password & View Inquiries'}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="admin-password" className="block text-xs font-medium text-slate-300">
                    Admin Password *
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter admin password"
                    className="w-full rounded-lg border border-slate-700/80 bg-[#040814] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <Lock className="h-4 w-4" />
                  <span>{authLoading ? 'Verifying...' : 'Sign In'}</span>
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
                  Admin Dashboard
                </p>
                <h1 className="font-display text-3xl font-bold tracking-tight text-slate-50">
                  Submitted Customer Inquiries
                </h1>
                <p className="text-sm text-slate-400">
                  {loadingInquiries
                    ? 'Loading inquiries...'
                    : `${filteredInquiries.length} of ${inquiries.length} ${
                        inquiries.length === 1 ? 'inquiry' : 'inquiries'
                      } shown`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter by name, service, email..."
                    aria-label="Filter inquiries"
                    className="w-64 rounded-lg border border-slate-700/80 bg-[#081022] py-2.5 pl-10 pr-4 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => void fetchInquiries(token)}
                  disabled={loadingInquiries}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700/80 bg-[#081022] px-4 py-2.5 text-xs font-medium text-slate-200 hover:border-cyan-400 hover:text-cyan-300 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loadingInquiries ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>
              </div>
            </div>

            {inquiriesError && (
              <div
                role="alert"
                className="rounded-xl border border-rose-500/40 bg-rose-950/30 px-5 py-4 text-sm text-rose-200"
              >
                {inquiriesError}
              </div>
            )}

            <div className="overflow-hidden rounded-2xl border border-slate-800/80 bg-[#081022]">
              {loadingInquiries && inquiries.length === 0 ? (
                <div className="p-12 text-center text-sm text-slate-400">
                  Loading inquiries from Supabase...
                </div>
              ) : filteredInquiries.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 p-14 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-800/80 text-cyan-400">
                    <Inbox className="h-6 w-6" />
                  </div>
                  <p className="font-display text-lg font-semibold text-slate-100">
                    {inquiries.length === 0
                      ? 'No customer inquiries submitted yet'
                      : 'No inquiries match your filter'}
                  </p>
                  <p className="max-w-md text-xs text-slate-400">
                    {inquiries.length === 0
                      ? 'New inquiries submitted through the contact form will appear here automatically.'
                      : 'Try clearing or adjusting your search query.'}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[780px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-800 bg-[#040814]/70 text-xs font-semibold uppercase tracking-wider text-slate-400">
                        <th className="px-5 py-4">Submitted</th>
                        <th className="px-5 py-4">Name</th>
                        <th className="px-5 py-4">Contact</th>
                        <th className="px-5 py-4">Service</th>
                        <th className="px-5 py-4">Message</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {filteredInquiries.map((item) => (
                        <tr
                          key={String(item.id)}
                          className="align-top transition-colors hover:bg-slate-900/40"
                        >
                          <td className="px-5 py-4 font-mono-tabular text-xs text-slate-400 whitespace-nowrap">
                            {formatTimestamp(item.created_at)}
                          </td>
                          <td className="px-5 py-4 font-medium text-slate-100 whitespace-nowrap">
                            {item.name}
                          </td>
                          <td className="px-5 py-4 space-y-1 text-xs">
                            <div>
                              {/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(item.email) ? (
                                <a
                                  href={`mailto:${item.email}`}
                                  className="inline-flex items-center gap-1.5 text-cyan-300 hover:underline"
                                >
                                  <Mail className="h-3 w-3 shrink-0" />
                                  <span>{item.email}</span>
                                </a>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 text-slate-300">
                                  <Mail className="h-3 w-3 shrink-0" />
                                  <span>{item.email}</span>
                                </span>
                              )}
                            </div>
                            <div>
                              {/^[+\d\s()-]{7,20}$/.test(item.phone) ? (
                                <a
                                  href={`tel:${item.phone.replace(/\s+/g, '')}`}
                                  className="inline-flex items-center gap-1.5 font-mono-tabular text-slate-300 hover:text-cyan-300"
                                >
                                  <Phone className="h-3 w-3 shrink-0" />
                                  <span>{item.phone}</span>
                                </a>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 font-mono-tabular text-slate-300">
                                  <Phone className="h-3 w-3 shrink-0" />
                                  <span>{item.phone}</span>
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-5 py-4 text-xs font-medium text-cyan-300">
                            {item.service || 'General Logistics Inquiry'}
                          </td>
                          <td className="px-5 py-4 max-w-md text-xs leading-relaxed text-slate-300 whitespace-pre-wrap">
                            {item.message}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
