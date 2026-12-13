import React, { useState } from 'react';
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
  BookOpen,
  Briefcase,
  Cpu,
  Terminal,
} from 'lucide-react';
import { Opportunity } from '../types';
import { OpportunityCard } from '../components/common/OpportunityCard';
import { INTERNSHIP_DOMAINS, PROJECT_DOMAINS } from '../config/branding';
import { isValidEmail } from '../utils/storage';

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
    title: 'Explore Technical Domains',
    desc: 'Browse internships across 14 engineering, AI/ML, cybersecurity, cloud, design, and analytics tracks.',
    icon: Compass,
  },
  {
    step: '02',
    title: 'Submit One Structured Application',
    desc: 'Share your academic details, technical skills, GitHub/LinkedIn links, motivation statement, and resume securely.',
    icon: FileCheck2,
  },
  {
    step: '03',
    title: 'Build Guided Real-World Projects',
    desc: 'Need practical project experience first? Work with mentors on architecture, prototyping, and deployment.',
    icon: Cpu,
  },
  {
    step: '04',
    title: 'Track Progress & Grow',
    desc: 'Monitor every application status directly from your student dashboard without losing track of submissions.',
    icon: Rocket,
  },
];

const WHY_CAMPUSLAUNCH = [
  {
    title: 'Transparent Listings Only',
    desc: 'Stipends, openings, and deadlines are displayed only when explicitly confirmed. Sample demos are clearly badged.',
    icon: ShieldCheck,
  },
  {
    title: 'Built for College Students & Freshers',
    desc: 'Designed specifically for undergraduate students and first-time applicants entering practical software and tech roles.',
    icon: GraduationCap,
  },
  {
    title: 'Ethical Project Mentorship',
    desc: 'Guidance focuses on hands-on coding, architecture understanding, documentation, and real deployment.',
    icon: BookOpen,
  },
  {
    title: 'Direct Persistent Tracking',
    desc: 'Every internship application and project inquiry reaches a real database backend with instant confirmation.',
    icon: Layers,
  },
];

const JOURNEY_STEPS = [
  {
    phase: 'Stage 1 · Skill Foundation',
    title: 'Clarify Your Technical Track',
    desc: 'Pick a focus area across Web, Python, Java, AI/ML, Cloud, Data, UI/UX, QA, or Cybersecurity.',
  },
  {
    phase: 'Stage 2 · Applied Prototype',
    title: 'Turn Ideas Into Working Systems',
    desc: 'Use CampusLaunch project mentorship to scope, architect, build, and document a clean working prototype.',
  },
  {
    phase: 'Stage 3 · Internship Readiness',
    title: 'Apply With Proof of Work',
    desc: 'Submit structured applications backed by real repositories, portfolio links, and a tailored motivation note.',
  },
  {
    phase: 'Stage 4 · Career Momentum',
    title: 'Track & Convert Opportunities',
    desc: 'Follow application updates in your student dashboard and prepare cleanly for technical evaluations.',
  },
];

const HOME_FAQS = [
  {
    q: 'Who can use CampusLaunch?',
    a: 'CampusLaunch is built for college students, undergraduates, and recent graduates looking for technical internships and structured mentorship on practical projects.',
  },
  {
    q: 'Are all internship listings paid or guaranteed?',
    a: 'No. We never invent stipends, openings, or placement claims. Compensation, number of openings, and deadlines appear on a listing only when confirmed by the organizer.',
  },
  {
    q: 'How does "Build Your Project With CampusLaunch" work?',
    a: 'You submit your domain, preferred tech stack, idea or need for topic selection, and academic timeline. Our team reviews your request to provide mentorship, architecture planning, prototype guidance, and deployment assistance — always focused on genuine learning.',
  },
  {
    q: 'Where do my applications and resume go?',
    a: 'Applications are stored directly in our secure database backend, and uploaded resumes are placed in private access-controlled storage accessible only to authorized reviewers.',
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
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [contact, setContact] = useState({ name: '', email: '', subject: '', message: '' });
  const [contactSending, setContactSending] = useState(false);
  const [contactSent, setContactSent] = useState(false);
  const [contactError, setContactError] = useState('');

  const publishedInternships = opportunities.filter(
    (o) => o.publicationStatus === 'published' && o.approvalStatus === 'approved'
  );
  const featuredInternships = publishedInternships.slice(0, 6);

  const countByDomain = (domain: string) =>
    publishedInternships.filter((o) => o.category.toLowerCase() === domain.toLowerCase()).length;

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
      setContactError('Please share at least 10 characters in your message.');
      return;
    }
    setContactSending(true);
    try {
      await onSubmitContact({
        name: contact.name.trim(),
        email: contact.email.trim(),
        subject: contact.subject.trim() || 'CampusLaunch General Inquiry',
        message: contact.message.trim(),
      });
      setContactSent(true);
      setContact({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setContactError(err instanceof Error ? err.message : 'Unable to send message right now.');
    } finally {
      setContactSending(false);
    }
  };

  return (
    <div className="bg-slate-50 text-slate-900">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-white border-b border-slate-200/80 cl-hero-grid">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-22 lg:py-26">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/70 text-blue-700 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                Student Internships &amp; Practical Project Mentorship
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-slate-900 leading-[1.08]">
                Launch Your Career.{' '}
                <span className="cl-gradient-text block sm:inline">Build Your Future.</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
                Discover meaningful internship opportunities, develop practical skills, and turn your ideas into real-world projects with CampusLaunch.
              </p>

              {/* Quick Domain Search */}
              <form onSubmit={handleHeroSearchSubmit} className="max-w-xl">
                <div className="flex flex-col sm:flex-row gap-2.5 p-1.5 bg-white rounded-2xl border border-slate-200 shadow-lg shadow-blue-950/5">
                  <div className="relative flex-1 flex items-center">
                    <Search className="w-4 h-4 text-slate-400 ml-3 shrink-0" />
                    <input
                      type="text"
                      value={heroSearch}
                      onChange={(e) => setHeroSearch(e.target.value)}
                      placeholder="Search roles, domains (e.g. Python, React, AI/ML)..."
                      aria-label="Search internships or technical domains"
                      className="w-full px-3 py-2.5 text-sm bg-transparent text-slate-900 placeholder:text-slate-400 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors shrink-0"
                  >
                    Find Internships
                  </button>
                </div>
              </form>

              {/* Hero CTAs */}
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('/internships')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-semibold shadow-md shadow-blue-600/20 transition-all"
                >
                  Explore Internships
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/build-project')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 hover:border-blue-300 text-sm font-semibold transition-all"
                >
                  <Code2 className="w-4 h-4 text-blue-600" />
                  Build Your Project
                </button>
              </div>
            </div>

            {/* Right Interactive Career Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-blue-800 p-1 shadow-xl shadow-blue-900/10">
                <div className="rounded-[1.35rem] bg-white p-6 sm:p-7 space-y-5">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <Briefcase className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">Student Launchpad</p>
                        <h2 className="text-base font-bold text-slate-900">Career &amp; Project Workspace</h2>
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
                      14 Tracks
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 flex items-start gap-3">
                      <CheckCircle2 className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">Structured Internship Discovery</p>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Filter opportunities by domain, required skills, duration, and remote/hybrid/on-site mode.
                        </p>
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 flex items-start gap-3">
                      <CheckCircle2 className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">Verified Application &amp; Resume Workflow</p>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Submit your resume, academic details, GitHub/LinkedIn, and track application status live.
                        </p>
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 flex items-start gap-3">
                      <CheckCircle2 className="w-4 h-4 text-sky-600 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">Build Your Project With CampusLaunch</p>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Get mentorship for prototype engineering, final-year planning, and production deployment.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between text-xs text-slate-500 border-t border-slate-100">
                    <span>Ready to start your application?</span>
                    <button
                      type="button"
                      onClick={() => navigate('/apply')}
                      className="font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
                    >
                      Apply Now <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED INTERNSHIP DOMAINS (14 CATEGORIES) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">Explore By Track</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">Featured Internship Domains</h2>
            <p className="text-sm text-slate-600 mt-2 max-w-2xl">
              Select a technical track to explore current openings, skill requirements, and project-ready pathways.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/internships')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            View All Domains <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {INTERNSHIP_DOMAINS.map((domain) => {
            const count = countByDomain(domain);
            return (
              <button
                key={domain}
                type="button"
                onClick={() => navigate(`/internships?category=${encodeURIComponent(domain)}`)}
                className="group text-left p-4 rounded-2xl bg-white border border-slate-200/90 hover:border-blue-400 hover:shadow-md hover:shadow-blue-950/5 transition-all flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-slate-900 group-hover:text-blue-700 transition-colors truncate">
                    {domain}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {count > 0 ? `${count} listed` : 'Explore track'}
                  </p>
                </div>
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors flex items-center justify-center shrink-0">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. LATEST INTERNSHIPS */}
      <section className="bg-white border-y border-slate-200/80 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Openings &amp; Previews</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">Current Internship Listings</h2>
              <p className="text-sm text-slate-600 mt-2 max-w-2xl">
                Every listing displays confirmed details only. Demo/sample previews are explicitly labeled so students never confuse sample formats with live seats.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/internships')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-sm font-semibold transition-colors self-start md:self-auto"
            >
              Browse All Internships <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-64 rounded-2xl bg-slate-100 animate-pulse border border-slate-200" />
              ))}
            </div>
          ) : featuredInternships.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
            <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center max-w-2xl mx-auto space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
                <Briefcase className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">New Verified Internships Are Added Regularly</h3>
              <p className="text-sm text-slate-600">
                We only display real, vetted listings when partners publish them. Submit a general internship interest profile or start building a practical portfolio project with our mentors while new roles are published.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('/apply')}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
                >
                  Submit Student Application Profile
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/build-project')}
                  className="px-5 py-2.5 rounded-xl bg-white border border-slate-300 hover:border-blue-400 text-slate-800 text-sm font-semibold transition-colors"
                >
                  Build Your Project
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-600">Simple Workflow</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">How CampusLaunch Works</h2>
          <p className="text-sm text-slate-600 mt-2">
            From picking your technical track to submitting a verified internship application or completing a working prototype.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-2xl bg-white border border-slate-200/90 p-6 shadow-sm hover:shadow-md transition-shadow space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
                    Step {item.step}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. BUILD YOUR PROJECT WITH CAMPUSLAUNCH */}
      <section className="bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white py-16 border-y border-blue-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-semibold">
                <Terminal className="w-3.5 h-3.5" />
                Practical Project Development Support
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold leading-tight">
                Build Your Project With CampusLaunch
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Have an academic project idea but unsure how to architect it? Need guidance choosing a practical topic, building a working prototype, writing clear technical documentation, or deploying live?
              </p>
              <ul className="space-y-2.5 text-sm text-slate-200">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-sky-400 mt-0.5 shrink-0" />
                  <span>Structured mentorship focused on genuine understanding and hands-on engineering.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-sky-400 mt-0.5 shrink-0" />
                  <span>Topic selection, system design, working prototype build, documentation &amp; deployment help.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-sky-400 mt-0.5 shrink-0" />
                  <span>Academic-integrity aligned: zero fabricated research or misrepresentation.</span>
                </li>
              </ul>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/build-project')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-blue-950 hover:bg-blue-50 text-sm font-bold shadow-lg transition-colors"
                >
                  Request Project Guidance
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {PROJECT_DOMAINS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => navigate(`/build-project?domain=${encodeURIComponent(cat)}`)}
                  className="text-left p-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 hover:border-sky-300/40 transition-all group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white">{cat}</span>
                    <ArrowRight className="w-4 h-4 text-sky-300 group-hover:translate-x-0.5 transition-transform shrink-0" />
                  </div>
                  <p className="text-xs text-slate-300 mt-1">Prototype, architecture &amp; mentor guidance</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. WHY CAMPUSLAUNCH & STUDENT JOURNEY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        <div>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Platform Principles</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">Why Students Choose CampusLaunch</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {WHY_CAMPUSLAUNCH.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Student Journey */}
        <div className="rounded-3xl bg-white border border-slate-200 p-7 sm:p-10 shadow-sm">
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">Growth Path</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">The Student Journey</h2>
            <p className="text-sm text-slate-600 mt-2">
              Designed to bridge classroom coursework and practical engineering experience step by step.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {JOURNEY_STEPS.map((stage, idx) => (
              <div key={stage.phase} className="relative p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">{stage.phase}</span>
                <h3 className="text-base font-bold text-slate-900">{stage.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{stage.desc}</p>
                {idx < JOURNEY_STEPS.length - 1 && (
                  <span className="hidden lg:block absolute top-1/2 -right-3 text-slate-300 font-bold" aria-hidden="true">
                    &rarr;
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FAQ & CONTACT SECTION */}
      <section className="bg-white border-t border-slate-200/80 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* FAQ Column */}
          <div className="lg:col-span-6 space-y-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-blue-600">Common Questions</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">Frequently Asked Questions</h2>
            </div>

            <div className="space-y-3">
              {HOME_FAQS.map((faq, idx) => {
                const open = openFaqIdx === idx;
                return (
                  <div key={faq.q} className="rounded-2xl border border-slate-200 bg-slate-50/70 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(open ? null : idx)}
                      aria-expanded={open}
                      className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm text-slate-900 hover:bg-slate-100/70 transition-colors"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-500 transition-transform shrink-0 ${open ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {open && <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed">{faq.a}</div>}
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => navigate('/faq')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Read all FAQs <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Direct Contact Form Column */}
          <div className="lg:col-span-6 rounded-3xl bg-slate-50 border border-slate-200 p-6 sm:p-8 shadow-sm">
            <h3 className="text-xl font-bold text-slate-900">Get in Touch With CampusLaunch</h3>
            <p className="text-sm text-slate-600 mt-1">
              Questions about an internship application, student project support, or hosting internship opportunities?
            </p>

            {contactSent ? (
              <div className="mt-6 rounded-2xl bg-emerald-50 border border-emerald-200 p-6 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <p className="text-base font-bold text-emerald-900">Message Received</p>
                <p className="text-sm text-emerald-700">Thank you for contacting CampusLaunch. Our team will respond shortly.</p>
                <button
                  type="button"
                  onClick={() => setContactSent(false)}
                  className="text-xs font-semibold text-emerald-800 underline pt-1"
                >
                  Send another inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="mt-5 space-y-4">
                {contactError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                    {contactError}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="home-contact-name" className="block text-xs font-semibold text-slate-700 mb-1">
                      Full Name
                    </label>
                    <input
                      id="home-contact-name"
                      type="text"
                      required
                      value={contact.name}
                      onChange={(e) => setContact({ ...contact, name: e.target.value })}
                      placeholder="Your name"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="home-contact-email" className="block text-xs font-semibold text-slate-700 mb-1">
                      Email Address
                    </label>
                    <input
                      id="home-contact-email"
                      type="email"
                      required
                      value={contact.email}
                      onChange={(e) => setContact({ ...contact, email: e.target.value })}
                      placeholder="you@college.edu"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="home-contact-subject" className="block text-xs font-semibold text-slate-700 mb-1">
                    Subject
                  </label>
                  <input
                    id="home-contact-subject"
                    type="text"
                    value={contact.subject}
                    onChange={(e) => setContact({ ...contact, subject: e.target.value })}
                    placeholder="Internship inquiry, student project guidance, or partnership"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="home-contact-message" className="block text-xs font-semibold text-slate-700 mb-1">
                    Message
                  </label>
                  <textarea
                    id="home-contact-message"
                    rows={3}
                    required
                    value={contact.message}
                    onChange={(e) => setContact({ ...contact, message: e.target.value })}
                    placeholder="Tell us how CampusLaunch can help you..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={contactSending}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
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
