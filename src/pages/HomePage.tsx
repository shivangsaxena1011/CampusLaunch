import React, { useState } from 'react';
import {
  Search,
  Rocket,
  Code2,
  Briefcase,
  Award,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Users,
  Building2,
  GraduationCap,
  Calendar,
  Lock,
  Layers,
  FileCheck,
  PlusCircle,
} from 'lucide-react';
import { Opportunity } from '../types';
import { OpportunityCard } from '../components/common/OpportunityCard';
import { SITE_CONFIG } from '../config/branding';

interface HomePageProps {
  opportunities: Opportunity[];
  navigate: (path: string) => void;
  savedOpportunityIds: string[];
  onToggleSave: (opp: Opportunity) => void;
  onInitiateApply: (opp: Opportunity) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  opportunities,
  navigate,
  savedOpportunityIds,
  onToggleSave,
  onInitiateApply,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/hackathons?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/hackathons');
    }
  };

  // Published & Approved Opportunities Only
  const approvedOpportunities = opportunities.filter(
    (o) => o.publicationStatus === 'published' && o.approvalStatus === 'approved'
  );

  const featuredOpportunities = approvedOpportunities
    .filter((o) => o.featuredStatus)
    .slice(0, 6);

  const hackathons = approvedOpportunities
    .filter((o) => o.type === 'hackathon')
    .slice(0, 3);

  const internships = approvedOpportunities
    .filter((o) => o.type === 'internship')
    .slice(0, 3);

  const quickCategories = [
    { label: 'Full Stack', path: '/hackathons?category=Full+Stack' },
    { label: 'AI & ML', path: '/hackathons?category=AI+%2F+Machine+Learning' },
    { label: 'Paid Internships', path: '/internships' },
    { label: 'National Hackathons', path: '/hackathons' },
    { label: 'Remote Gigs', path: '/internships?mode=online' },
  ];

  return (
    <div className="space-y-20 pb-20">
      {/* 1. HERO SECTION */}
      <section className="relative pt-12 sm:pt-20 pb-16 overflow-hidden">
        {/* Decorative soft glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[350px] bg-gradient-to-tr from-blue-400/10 via-indigo-400/10 to-purple-400/10 blur-3xl -z-10 rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          {/* Announcement badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-bold animate-in fade-in slide-in-from-top-3 duration-200">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
            <span>Discover Verified Student Opportunities Across India</span>
            <ArrowRight className="w-3.5 h-3.5 text-blue-500" />
          </div>

          {/* Hero Headline */}
          <div className="max-w-4xl mx-auto space-y-4">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.12]">
              {SITE_CONFIG.tagline.replace('Starts Here.', '')}{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600">
                Starts Here.
              </span>
            </h1>
            <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
              Discover verified hackathons, internships, and practical engineering experiences in one place — built for university students, campus tech clubs, and student builders.
            </p>
          </div>

          {/* Hero Primary & Secondary CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/hackathons')}
              className="px-6 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/25 transition-all flex items-center gap-2"
            >
              <span>Explore Hackathons</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/internships')}
              className="px-6 py-3.5 rounded-2xl bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm border border-slate-200 shadow-xs transition-colors flex items-center gap-2"
            >
              <span>Find Internships</span>
              <Briefcase className="w-4 h-4 text-slate-500" />
            </button>
          </div>

          {/* Central Search Form */}
          <div className="max-w-2xl mx-auto pt-2">
            <form
              onSubmit={handleSearchSubmit}
              className="p-2 sm:p-2.5 bg-white rounded-2xl sm:rounded-3xl border border-slate-200 shadow-xl shadow-blue-500/5 flex flex-col sm:flex-row items-center gap-2"
            >
              <div className="flex-1 flex items-center gap-2.5 px-3 w-full">
                <Search className="w-5 h-5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by skill (Go, React, Python) or hackathon name..."
                  className="w-full text-sm text-slate-900 placeholder-slate-400 focus:outline-none py-1.5"
                />
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 rounded-xl sm:rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-xs transition-all flex items-center justify-center gap-2"
              >
                <span>Search</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Quick Filter Pills */}
            <div className="flex items-center justify-center gap-2 flex-wrap pt-4">
              <span className="text-xs text-slate-400 font-medium">Popular:</span>
              {quickCategories.map((c) => (
                <button
                  key={c.label}
                  type="button"
                  onClick={() => navigate(c.path)}
                  className="px-3 py-1 rounded-full bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-600 text-xs font-semibold transition-all border border-slate-200/60"
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Verifiable Platform Principles (No Fabricated Stats) */}
          <div className="pt-8 max-w-4xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-1">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold mx-auto mb-1">
                <FileCheck className="w-4 h-4" />
              </div>
              <p className="text-sm font-bold text-slate-900">100% Curated</p>
              <p className="text-[11px] text-slate-500">Every listing verified for authenticity</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-1">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold mx-auto mb-1">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <p className="text-sm font-bold text-slate-900">Direct Applications</p>
              <p className="text-[11px] text-slate-500">Official organizers or verified forms</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-1">
              <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center font-bold mx-auto mb-1">
                <Lock className="w-4 h-4" />
              </div>
              <p className="text-sm font-bold text-slate-900">DPDP Act Compliant</p>
              <p className="text-[11px] text-slate-500">Student data is never sold or shared</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-1">
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-bold mx-auto mb-1">
                <Sparkles className="w-4 h-4" />
              </div>
              <p className="text-sm font-bold text-slate-900">Free for Students</p>
              <p className="text-[11px] text-slate-500">Zero hidden fees to apply or participate</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED OPPORTUNITIES SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
              <Sparkles className="w-4 h-4" />
              <span>Verified Database Listings</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              Featured Opportunities
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              National hackathons and technical internships published and verified on the platform.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/hackathons')}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-blue-600 bg-white border border-slate-200 hover:border-blue-200 shadow-xs transition-colors flex items-center gap-1.5"
            >
              <span>All Hackathons</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/internships')}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors flex items-center gap-1.5"
            >
              <span>All Internships</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Opportunity Cards Grid or Informative Empty State */}
        {featuredOpportunities.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredOpportunities.map((opp) => (
              <OpportunityCard
                key={opp.id}
                opportunity={opp}
                navigate={navigate}
                isSaved={savedOpportunityIds.includes(opp.id)}
                onToggleSave={() => onToggleSave(opp)}
                onInitiateApply={onInitiateApply}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center space-y-4 shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto shadow-xs">
              <Calendar className="w-7 h-7" />
            </div>
            <div className="max-w-md mx-auto space-y-1.5">
              <h3 className="text-lg font-bold text-slate-900">
                No Featured Opportunities Published Yet
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                We review every opportunity against verified college circulars and official organizer domains before featuring.
              </p>
            </div>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/organizer')}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm shadow-blue-500/25 transition-all flex items-center gap-1.5"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Post as an Organizer</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/hackathons')}
                className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
              >
                Browse All Hackathons
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 3. HOW IT WORKS 4-STEP ROADMAP */}
      <section className="bg-gradient-to-b from-slate-50 to-white border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-200/60">
              Your Campus Roadmap
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              How CampusLaunch Powers Your Career
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Discover authentic opportunities, apply with genuine proof-of-work, and accelerate your engineering journey.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'Discover',
                description:
                  'Filter verified hackathons and internships by tech stack (Go, React, Python), mode (online/offline), and timeline.',
                icon: Search,
              },
              {
                step: '02',
                title: 'Apply',
                description:
                  'Submit internal applications with your GitHub proof-of-work or proceed securely to official organizer portals.',
                icon: Rocket,
              },
              {
                step: '03',
                title: 'Participate',
                description:
                  'Collaborate in competitive hackathons, prototype real MVPs, pitch to juries, and build practical industry projects.',
                icon: Code2,
              },
              {
                step: '04',
                title: 'Grow',
                description:
                  'Turn competitive achievements and practical internships into career momentum and placement interviews.',
                icon: Award,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4 hover:shadow-md transition-shadow relative"
                >
                  <span className="text-4xl font-black text-slate-100 absolute top-5 right-5 select-none">
                    {item.step}
                  </span>
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. BENEFITS FOR STUDENTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
            Built For Students
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
            Why University Builders Choose CampusLaunch
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Everything you need to discover, prepare, and apply for genuine career-accelerating opportunities.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Zero Fake Listings</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Every hackathon and internship is vetted. We reject paid training scams, multi-level marketing traps, and unverified postings.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Unified Student Dashboard</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Track all your submitted applications, bookmarked events, and review statuses in a single personal dashboard.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Strict Data Privacy</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Full compliance with India's DPDP Act 2023. You have full right to data access and one-click account and data erasure anytime.
            </p>
          </div>
        </div>
      </section>

      {/* 5. FOR COLLEGES AND ORGANIZATIONS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 relative overflow-hidden shadow-xl">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-1.5 bg-blue-500/20 text-blue-300 border border-blue-500/30 text-xs font-bold px-3 py-1 rounded-full">
              <Building2 className="w-3.5 h-3.5" />
              <span>For Colleges, Tech Clubs & Companies</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">
              Host Your Hackathon or Hire Student Developers
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Reach motivated engineering students and hackathon participants across top Indian tech institutes. Publish verified listings, review applications, and manage participant selection with transparent workflows.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/organizations')}
                className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-500/25 transition-all flex items-center gap-2"
              >
                <span>Partner With Us</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/organizer')}
                className="px-6 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-colors flex items-center gap-1.5"
              >
                <span>Organizer Portal</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. FINAL CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6 pt-6">
        <div className="max-w-xl mx-auto space-y-3">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
            Ready to Take Your Next Step?
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Join the student platform built to accelerate your engineering career with verified opportunities.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/signup')}
            className="px-8 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/25 transition-all"
          >
            Create Free Account
          </button>
          <button
            type="button"
            onClick={() => navigate('/hackathons')}
            className="px-8 py-3.5 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm border border-slate-200 shadow-xs transition-colors"
          >
            Browse Opportunities
          </button>
        </div>
      </section>
    </div>
  );
};
