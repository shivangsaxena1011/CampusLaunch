import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Send,
  ShieldCheck,
  Handshake,
  FileText,
  Code2,
  FlaskConical,
  Rocket,
  ClipboardCheck,
  Quote,
  UserCheck,
  SearchCheck,
  Inbox,
} from 'lucide-react';
import { BusinessInquiry, UserAccount } from '../types';
import { SERVICES, PROJECT_LIFECYCLE } from '../config/branding';

interface ServicesPageProps {
  navigate: (path: string) => void;
  currentUser: UserAccount | null;
  onSubmitInquiry: (data: Omit<BusinessInquiry, 'id' | 'status' | 'createdAt'>) => Promise<void>;
  notify: (msg: string, type?: 'success' | 'info' | 'error' | 'warning') => void;
}

const lifecycleIcons = [Inbox, SearchCheck, Quote, FileText, UserCheck, Code2, ClipboardCheck, FlaskConical, Rocket, Handshake];

export const ServicesPage: React.FC<ServicesPageProps> = ({ navigate, currentUser, onSubmitInquiry, notify }) => {
  const initialCategory = new URLSearchParams(window.location.search).get('category') || '';
  const [form, setForm] = useState({
    clientName: currentUser?.name || '',
    businessName: '',
    email: currentUser?.email || '',
    phone: '',
    category: SERVICES.includes(initialCategory as (typeof SERVICES)[number]) ? initialCategory : SERVICES[0],
    description: '',
    budgetRange: '',
    timeline: '',
    referenceUrl: '',
    technologies: '',
  });
  const [honeypot, setHoneypot] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot.trim()) {
      notify('Submission rejected by spam filter.', 'error');
      return;
    }
    if (form.description.trim().length < 30) {
      notify('Please describe your project in a little more detail (at least 30 characters) so we can analyse it properly.', 'error');
      return;
    }
    setSending(true);
    try {
      await onSubmitInquiry({
        clientName: form.clientName.trim(),
        businessName: form.businessName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        category: form.category,
        description: form.description.trim(),
        budgetRange: form.budgetRange.trim() || undefined,
        timeline: form.timeline.trim() || undefined,
        referenceUrl: form.referenceUrl.trim() || undefined,
        technologies: form.technologies.split(',').map((t) => t.trim()).filter(Boolean),
      });
      setSubmitted(true);
    } catch {
      /* App surfaced the error */
    } finally {
      setSending(false);
    }
  };

  const input =
    'w-full rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[#22D3EE]';
  const label = 'mb-1.5 block text-[12px] font-bold text-slate-300';

  return (
    <div className="bg-[#080713] text-[#F8FAFC]">
      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 pb-14 pt-16 sm:px-6 lg:px-8">
        <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#A78BFA]">
          <span className="h-px w-8 bg-[#22D3EE]/70" /> Youth Forge — Digital Services
        </span>
        <h1 className="font-display mt-4 max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
          Websites, products and platforms — <span className="forge-gradient-text">built by mentored student teams.</span>
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
          You brief Youth Forge like any professional studio: requirement analysis, a written quotation,
          an agreement, then development by an assigned student team with a named mentor. You follow every
          stage in your client dashboard. Nothing is charged or confirmed until it is agreed in writing.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <a href="#inquiry" className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#7c3aed] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_30px_rgba(139,92,246,0.35)] transition hover:brightness-110">
            Start your inquiry <ArrowRight className="h-4 w-4" />
          </a>
          <button type="button" onClick={() => navigate(currentUser ? '/client' : '/signup')} className="forge-glass inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition hover:bg-white/10">
            {currentUser ? 'Open client dashboard' : 'Create a client account'}
          </button>
        </div>
      </section>

      {/* Services grid */}
      <section className="border-y border-white/8 bg-[#120D24]/50">
        <div className="mx-auto grid max-w-7xl gap-4 px-4 py-16 sm:grid-cols-2 sm:px-6 lg:grid-cols-5 lg:px-8">
          {SERVICES.map((s, i) => (
            <a key={s} href="#inquiry" onClick={() => setForm((f) => ({ ...f, category: s }))} className="forge-glass group rounded-2xl p-5 transition hover:border-[#8B5CF6]/50">
              <span className="font-display text-[11px] font-bold text-[#22D3EE]">{String(i + 1).padStart(2, '0')}</span>
              <span className="mt-2 block text-sm font-semibold leading-snug">{s}</span>
              <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-[#A78BFA] opacity-0 transition group-hover:opacity-100">
                Enquire <ArrowRight className="h-3 w-3" />
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* Lifecycle */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#A78BFA]">
          <span className="h-px w-8 bg-[#22D3EE]/70" /> How a project runs
        </span>
        <h2 className="font-display mt-3 text-3xl font-bold">Ten stages. No surprises.</h2>
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {PROJECT_LIFECYCLE.map((stage, i) => {
            const Icon = lifecycleIcons[i];
            return (
              <li key={stage} className="forge-glass rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <Icon className="h-5 w-5 text-[#22D3EE]" />
                  <span className="font-display text-[11px] font-bold text-slate-500">{String(i + 1).padStart(2, '0')}</span>
                </div>
                <p className="mt-3 text-sm font-bold">{stage}</p>
                <p className="mt-1.5 text-[12px] leading-relaxed text-slate-400">
                  {[
                    'You describe the goal, budget range and timeline.',
                    'Youth Forge reviews scope, risks and feasibility.',
                    'A written quotation with milestones and payment schedule.',
                    'Scope and terms agreed before any build work.',
                    'Students invited with defined roles; mentor assigned.',
                    'Sprint work on tasks, visible in both dashboards.',
                    'Mentor and client review of each milestone.',
                    'QA, fixes and acceptance checks.',
                    'Launch to your hosting, with documentation.',
                    'Deliverables handed over; experience recorded for students.',
                  ][i]}
                </p>
              </li>
            );
          })}
        </ol>
        <div className="forge-glass mt-8 flex flex-col gap-3 rounded-2xl p-5 text-sm text-slate-300 sm:flex-row sm:items-center">
          <ShieldCheck className="h-6 w-6 shrink-0 text-emerald-400" />
          <p>
            <strong className="text-white">About payments:</strong> this platform does not take online payments or
            generate automatic payment confirmations. Quotation, invoicing and payment recording happen
            explicitly between you and Youth Forge, and paid invoices appear in your client dashboard once recorded by an administrator.
          </p>
        </div>
      </section>

      {/* Inquiry form */}
      <section id="inquiry" className="border-t border-white/8 bg-[#120D24]/50 scroll-mt-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.25fr] lg:px-8 lg:py-20">
          <div>
            <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#A78BFA]">
              <span className="h-px w-8 bg-[#22D3EE]/70" /> Project inquiry
            </span>
            <h2 className="font-display mt-3 text-3xl font-bold">Tell us what you want to build</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              This is a requirement-analysis request, not a purchase. Submitting it creates no obligation
              and charges nothing — it puts your brief in front of the Youth Forge team, who respond by email
              with next steps and, where appropriate, a quotation.
            </p>
            {currentUser && currentRoleIsClient(currentUser) && (
              <p className="mt-4 rounded-xl border border-[#22D3EE]/30 bg-[#22D3EE]/10 px-4 py-3 text-[12px] text-slate-200">
                You&apos;re signed in as a client — after we convert your inquiry, the project will appear in your{' '}
                <button type="button" onClick={() => navigate('/client')} className="font-bold text-[#22D3EE] underline-offset-4 hover:underline">client dashboard</button>.
              </p>
            )}
            <ul className="mt-6 space-y-2.5 text-sm text-slate-300">
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /> Response by email with analysis, not an automated quote</li>
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /> Budget range stays between you and Youth Forge</li>
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /> No work starts before a written agreement</li>
            </ul>
          </div>

          {submitted ? (
            <div className="forge-glass rounded-3xl p-10 text-center" role="status">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
              <h3 className="font-display mt-4 text-xl font-bold">Inquiry received</h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
                Thank you, {form.clientName.split(' ')[0]}. Youth Forge will review the requirements for
                “{form.businessName}” and reply to {form.email}. Keep that email handy — quotations are
                agreed in writing, never auto-generated here.
              </p>
              {currentUser ? (
                <button type="button" onClick={() => navigate('/client')} className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#8B5CF6] px-6 py-3 text-sm font-bold text-white hover:bg-[#7c3aed]">
                  View client dashboard <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button type="button" onClick={() => navigate('/signup')} className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#8B5CF6] px-6 py-3 text-sm font-bold text-white hover:bg-[#7c3aed]">
                  Create an account to track it <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="forge-glass space-y-4 rounded-3xl p-6 sm:p-8">
              <input type="text" name="website_url_hp" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} style={{ display: 'none' }} tabIndex={-1} autoComplete="off" aria-hidden="true" />
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="bi-name" className={label}>Your name *</label>
                  <input id="bi-name" required value={form.clientName} onChange={set('clientName')} className={input} placeholder="Full name" autoComplete="name" />
                </div>
                <div>
                  <label htmlFor="bi-business" className={label}>Business / organisation *</label>
                  <input id="bi-business" required value={form.businessName} onChange={set('businessName')} className={input} placeholder="Business name" />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="bi-email" className={label}>Work email *</label>
                  <input id="bi-email" required type="email" value={form.email} onChange={set('email')} className={input} placeholder="you@business.com" autoComplete="email" />
                </div>
                <div>
                  <label htmlFor="bi-phone" className={label}>Phone (optional)</label>
                  <input id="bi-phone" value={form.phone} onChange={set('phone')} className={input} placeholder="+91 …" autoComplete="tel" />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="bi-category" className={label}>Project category *</label>
                  <select id="bi-category" value={form.category} onChange={set('category')} className={`${input} [&>option]:text-slate-900`}>
                    {SERVICES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="bi-budget" className={label}>Budget range (optional)</label>
                  <input id="bi-budget" value={form.budgetRange} onChange={set('budgetRange')} className={input} placeholder="e.g. ₹50k–₹1.5L, or &quot;to be discussed&quot;" />
                </div>
              </div>
              <div>
                <label htmlFor="bi-desc" className={label}>Project description *</label>
                <textarea id="bi-desc" required rows={5} value={form.description} onChange={set('description')} className={`${input} resize-none`} placeholder="What are you building? Who is it for? What does success look like? Any must-have features?" />
                <p className="mt-1 text-[11px] text-slate-500">{form.description.trim().length}/30 minimum characters</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="bi-timeline" className={label}>Preferred timeline (optional)</label>
                  <input id="bi-timeline" value={form.timeline} onChange={set('timeline')} className={input} placeholder="e.g. 6–8 weeks, flexible" />
                </div>
                <div>
                  <label htmlFor="bi-ref" className={label}>Reference website (optional)</label>
                  <input id="bi-ref" value={form.referenceUrl} onChange={set('referenceUrl')} className={input} placeholder="https://…" inputMode="url" />
                </div>
              </div>
              <div>
                <label htmlFor="bi-tech" className={label}>Preferred technologies (optional, comma-separated)</label>
                <input id="bi-tech" value={form.technologies} onChange={set('technologies')} className={input} placeholder="React, PostgreSQL, Razorpay…" />
              </div>
              <button type="submit" disabled={sending} className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#7c3aed] px-7 py-3 text-sm font-bold text-white shadow-[0_8px_30px_rgba(139,92,246,0.35)] transition hover:brightness-110 disabled:opacity-60">
                <Send className="h-4 w-4" /> {sending ? 'Submitting…' : 'Submit inquiry'}
              </button>
              <p className="text-[11px] text-slate-500">Submitting sends your details to Youth Forge for requirement analysis. We never sell inquiry data.</p>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};

function currentRoleIsClient(u: UserAccount) {
  return u.role === 'client';
}
