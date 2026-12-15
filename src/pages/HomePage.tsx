import React, { Suspense, lazy, useState } from 'react';
import {
  Search,
  ArrowRight,
  ShieldCheck,
  GraduationCap,
  Code2,
  Sparkles,
  CheckCircle2,
  Send,
  ChevronDown,
  Layers,
  Compass,
  FileCheck2,
  Rocket,
  Briefcase,
  Terminal,
} from 'lucide-react';
import { Opportunity } from '../types';
import { OpportunityCard } from '../components/common/OpportunityCard';
import { INTERNSHIP_DOMAINS, PROJECT_DOMAINS } from '../config/branding';
import { isValidEmail } from '../utils/storage';

const Hero3DLaunchpad = lazy(() => import('../components/three/Hero3DLaunchpad'));

interface HomePageProps {
  opportunities: Opportunity[];
  navigate: (path: string) => void;
  savedOpportunityIds: string[];
  onToggleSave: (opp: Opportunity) => void;
  onInitiateApply: (opp: Opportunity) => void;
  onSubmitContact: (data: { name: string; email: string; subject: string; message: string }) => Promise<void>;
  backendConfigured: boolean;
  loading: boolean;
}

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Pick Your Domain',
    desc: 'Browse 14 engineering, AI/ML, cloud, security, design, and analytics internship tracks.',
    icon: Compass,
  },
  {
    step: '02',
    title: 'Apply Once With Your Resume',
    desc: 'Submit your academic details, skills, GitHub/LinkedIn, and resume cleanly with live status tracking.',
    icon: FileCheck2,
  },
  {
    step: '03',
    title: 'Build Guided Real-World Projects',
    desc: 'Need project experience first? Work with mentors on prototypes, documentation, and deployment.',
    icon: Rocket,
  },
];

const WHY_CAMPUSLAUNCH = [
  {
    title: 'Verified Details Only',
    desc: 'Stipends, openings, and deadlines show only when confirmed. Sample demos are always labeled clearly.',
    icon: ShieldCheck,
  },
  {
    title: 'Student-First Experience',
    desc: 'Built specifically for college learners and freshers seeking practical technical roles.',
    icon: GraduationCap,
  },
  {
    title: 'Direct Database Persistence',
    desc: 'Every application and project request reaches a secure backend with private resume storage.',
    icon: Layers,
  },
];

const HOME_FAQS = [
  {
    q: 'Who can apply on CampusLaunch?',
    a: 'College students, undergraduates, and recent graduates exploring internships or guided technical projects.',
  },
  {
    q: 'Are stipends and openings guaranteed to be shown?',
    a: 'Only when confirmed by the organizer. We never display fabricated salary claims or invented vacancies.',
  },
  {
    q: 'How does "Build Your Project With CampusLaunch" work?',
    a: 'Share your domain, idea or topic need, tech stack, and deadline. Our mentors guide scoping, prototype engineering, documentation, and deployment ethically.',
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  opportunities,
  navigate,
  savedOpportunityIds,
  onToggleSave,
  onInitiateApply,
  onSubmitContact,
  loading,
}) => {
  const [heroSearch, setHeroSearch] = useState('');
  const [showAllDomains, setShowAllDomains] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [contact, setContact] = useState({ name: '', email: '', message: '' });
  const [contactSending, setContactSending] = useState(false);
  const [contactSent, setContactSent] = useState(false);
  const [contactError, setContactError] = useState('');

  const publishedInternships = opportunities.filter(
    (o) => o.publicationStatus === 'published' && o.approvalStatus === 'approved'
  );
  const featuredInternships = publishedInternships.slice(0, 6);

  const visibleDomains = showAllDomains ? INTERNSHIP_DOMAINS : INTERNSHIP_DOMAINS.slice(0, 8);

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroSearch.trim();
    navigate(q ? `/internships?q=${encodeURIComponent(q)}` : '/internships');
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactError('');
    if (contact.name.trim().length < 2) {
      setContactError('Please enter your name.');
      return;
    }
    if (!isValidEmail(contact.email)) {
      setContactError('Please enter a valid email address.');
      return;
    }
    if (contact.message.trim().length < 10) {
      setContactError('Please enter at least 10 characters in your message.');
      return;
    }
    setContactSending(true);
    try {
      await onSubmitContact({
        name: contact.name.trim(),
        email: contact.email.trim(),
        subject: 'CampusLaunch Home Inquiry',
        message: contact.message.trim(),
      });
      setContactSent(true);
      setContact({ name: '', email: '', message: '' });
    } catch (err) {
      setContactError(err instanceof Error ? err.message : 'Unable to send message right now.');
    } finally {
      setContactSending(false);
    }
  };

  return (
    <div className="bg-slate-50 text-slate-900 overflow-x-clip">
      {/* 1. CLEAN FOCUSED HERO */}
      <section className="relative bg-white border-b border-slate-200/80 cl-hero-grid">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200/70 text-blue-700 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>Internships &amp; Project Mentorship</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight text-slate-900 leading-[1.08]">
                Launch Your Career.{' '}
                <span className="cl-gradient-text block sm:inline">Build Your Future.</span>
              </h1>

              <p className="text-sm sm:text-lg text-slate-600 max-w-xl leading-relaxed">
                Discover meaningful internship opportunities, develop practical skills, and turn your ideas into real-world projects with CampusLaunch.
              </p>

              {/* Quick Search Bar */}
              <form onSubmit={handleHeroSearchSubmit} className="max-w-xl">
                <div className="flex items-center gap-2 p-1.5 bg-white rounded-2xl border border-slate-200 shadow-sm focus-within:ring-2 focus-within:ring-blue-500/30 focus-within:border-blue-400">
                  <Search className="w-4 h-4 text-slate-400 ml-2.5 shrink-0" />
                  <input
                    id="hero-search"
                    name="q"
                    type="text"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder="Search Python, React, AI/ML..."
                    aria-label="Search internships or domains"
                    className="min-w-0 flex-1 px-1.5 py-2 text-sm bg-transparent text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold transition-colors shrink-0"
                  >
                    Search
                  </button>
                </div>
              </form>

              {/* Paired Primary & Secondary CTAs */}
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('/internships')}
                  className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-[12px] sm:text-sm font-semibold whitespace-nowrap shadow-md shadow-blue-600/20 transition-all"
                >
                  <span>Explore Internships</span>
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/build-project')}
                  className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-6 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 hover:border-blue-300 text-[12px] sm:text-sm font-semibold whitespace-nowrap transition-all"
                >
                  <Code2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 shrink-0" />
                  <span>Build Your Project</span>
                </button>
              </div>
            </div>

            {/* Interactive 3D Stage */}
            <div className="lg:col-span-6">
              <div className="relative h-[300px] sm:h-[420px] lg:h-[480px] rounded-3xl overflow-hidden bg-gradient-to-br from-slate-950 via-[#0F2460] to-[#312E81] border border-blue-500/30 shadow-xl shadow-blue-950/15">
                <Suspense
                  fallback={
                    <div className="w-full h-full flex items-center justify-center text-blue-200 text-xs font-medium">
                      Loading interactive 3D launchpad...
                    </div>
                  }
                >
                  <Hero3DLaunchpad />
                </Suspense>

                <div className="pointer-events-none absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[11px] font-medium text-sky-100">
                    <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
                    <span className="hidden sm:inline">Interactive 3D · Move cursor or click to boost</span>
                    <span className="sm:hidden">Tap rocket to boost launch</span>
                  </span>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-blue-500/25 backdrop-blur-md border border-blue-300/30 text-[10px] font-bold text-blue-100 uppercase tracking-wider">
                    14 Domains
                  </span>
                </div>

                {/* Desktop frosted overlay cards; compact bar on mobile so sculpture stays unobstructed */}
                <div className="pointer-events-none hidden sm:grid sm:grid-cols-2 gap-2.5 absolute bottom-4 left-4 right-4">
                  <div className="rounded-2xl bg-white/90 backdrop-blur-md border border-white/80 p-3.5 shadow-lg">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600">Internships</p>
                    <p className="text-xs font-bold text-slate-900 mt-0.5">Verified Skill &amp; Resume Workflow</p>
                  </div>
                  <div className="rounded-2xl bg-white/90 backdrop-blur-md border border-white/80 p-3.5 shadow-lg">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">Mentored Builds</p>
                    <p className="text-xs font-bold text-slate-900 mt-0.5">Prototypes &amp; Final-Year Guidance</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. COMPACT TECHNICAL DOMAIN EXPLORER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Browse by Domain</h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">Jump straight to internships in your focus area.</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/internships')}
            className="text-xs sm:text-sm font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
          >
            All Opportunities <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {visibleDomains.map((domain) => (
            <button
              key={domain}
              type="button"
              onClick={() => navigate(`/internships?category=${encodeURIComponent(domain)}`)}
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-blue-400 hover:bg-blue-50/70 text-xs sm:text-sm font-medium text-slate-800 hover:text-blue-700 transition-colors shadow-2xs"
            >
              {domain}
            </button>
          ))}
          {INTERNSHIP_DOMAINS.length > 8 && (
            <button
              type="button"
              onClick={() => setShowAllDomains((v) => !v)}
              className="px-3.5 py-2 rounded-xl bg-blue-50 border border-blue-200 text-xs sm:text-sm font-semibold text-blue-700 hover:bg-blue-100 transition-colors"
            >
              {showAllDomains ? 'Show fewer' : `+${INTERNSHIP_DOMAINS.length - 8} more tracks`}
            </button>
          )}
        </div>
      </section>

      {/* 3. CURRENT INTERNSHIPS */}
      <section className="bg-white border-y border-slate-200/80 py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Current Internship Listings</h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Confirmed details only — sample demos carry an explicit label.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/apply')}
              className="px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs sm:text-sm font-semibold transition-colors"
            >
              Apply Now &rarr;
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-56 rounded-2xl bg-slate-100 animate-pulse border border-slate-200" />
              ))}
            </div>
          ) : featuredInternships.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {featuredInternships.map((opp) => (
                <OpportunityCard
                  key={opp.id}
                  opportunity={opp}
                  navigate={navigate}
                  isSaved={savedOpportunityIds.includes(opp.id)}
                  onToggleSave={() => onToggleSave(opp)}
                  onInitiateApply={() => onInitiateApply(opp)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-7 sm:p-10 text-center max-w-2xl mx-auto space-y-3.5">
              <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
                <Briefcase className="w-5 h-5" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">Verified Internships Publish Here</h3>
              <p className="text-xs sm:text-sm text-slate-600">
                We never fabricate openings. Submit your internship application profile now or request project guidance while partners post new roles.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('/apply')}
                  className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold"
                >
                  Submit Student Profile
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/build-project')}
                  className="px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:border-blue-400 text-slate-800 text-xs sm:text-sm font-semibold"
                >
                  Build Your Project
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. STREAMLINED BUILD YOUR PROJECT SPOTLIGHT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white p-6 sm:p-10 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-semibold">
              <Terminal className="w-3.5 h-3.5" />
              Mentored Student Projects
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold">Build Your Project With CampusLaunch</h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
              Need help choosing a topic, building a working prototype, documenting architecture, or deploying? Get ethical, hands-on engineering mentorship.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {PROJECT_DOMAINS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => navigate(`/build-project?domain=${encodeURIComponent(cat)}`)}
                  className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-medium text-sky-100 transition-colors"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col items-start lg:items-end justify-center gap-3">
            <ul className="space-y-2 text-xs sm:text-sm text-slate-200 lg:text-right">
              <li className="inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
                <span>Prototype, architecture &amp; deployment guidance</span>
              </li>
              <li className="inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
                <span>Built for genuine student understanding</span>
              </li>
            </ul>
            <button
              type="button"
              onClick={() => navigate('/build-project')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white text-blue-950 hover:bg-blue-50 text-sm font-bold shadow-lg transition-colors mt-1"
            >
              Request Project Support <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 5. HOW IT WORKS + WHY CAMPUSLAUNCH */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                    Step {item.step}
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">{item.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {WHY_CAMPUSLAUNCH.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="rounded-2xl bg-blue-50/50 border border-blue-100 p-5 flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-white text-blue-600 border border-blue-100 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. FAQ + SIMPLE CONTACT */}
      <section className="bg-white border-t border-slate-200/80 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Quick Answers</h2>
              <button
                type="button"
                onClick={() => navigate('/faq')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
              >
                All FAQs <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="space-y-2.5">
              {HOME_FAQS.map((faq, idx) => {
                const open = openFaqIdx === idx;
                return (
                  <div key={faq.q} className="rounded-2xl border border-slate-200 bg-slate-50/70 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(open ? null : idx)}
                      aria-expanded={open}
                      className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 font-semibold text-xs sm:text-sm text-slate-900"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform shrink-0 ${open ? 'rotate-180' : ''}`} />
                    </button>
                    {open && <div className="px-4 pb-3.5 text-xs sm:text-sm text-slate-600">{faq.a}</div>}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-6 rounded-3xl bg-slate-50 border border-slate-200 p-5 sm:p-7">
            <h3 className="text-lg font-bold text-slate-900">Contact CampusLaunch</h3>
            <p className="text-xs text-slate-600 mt-1">Need help with an internship application or student project?</p>

            {contactSent ? (
              <div className="mt-4 rounded-2xl bg-emerald-50 border border-emerald-200 p-5 text-center space-y-2">
                <CheckCircle2 className="w-7 h-7 text-emerald-600 mx-auto" />
                <p className="text-sm font-bold text-emerald-900">Message Sent</p>
                <p className="text-xs text-emerald-700">We will respond to your email shortly.</p>
                <button type="button" onClick={() => setContactSent(false)} className="text-xs font-semibold text-emerald-800 underline">
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="mt-4 space-y-3">
                {contactError && (
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                    {contactError}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    id="home-contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={contact.name}
                    onChange={(e) => setContact({ ...contact, name: e.target.value })}
                    placeholder="Your name *"
                    aria-label="Your name"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    id="home-contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={contact.email}
                    onChange={(e) => setContact({ ...contact, email: e.target.value })}
                    placeholder="Email address *"
                    aria-label="Email address"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <textarea
                  id="home-contact-message"
                  name="message"
                  rows={3}
                  required
                  value={contact.message}
                  onChange={(e) => setContact({ ...contact, message: e.target.value })}
                  placeholder="How can we help you? *"
                  aria-label="Message"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  disabled={contactSending}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                >
                  <Send className="w-4 h-4" />
                  {contactSending ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
