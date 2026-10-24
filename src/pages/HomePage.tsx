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
  Terminal,
} from 'lucide-react';
import { Opportunity } from '../types';
import { OpportunityCard } from '../components/common/OpportunityCard';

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

  // Top Featured Opportunities (limit to 6)
  const featuredOpportunities = opportunities
    .filter((o) => o.featuredStatus && o.approvalStatus === 'approved')
    .slice(0, 6);

  const quickCategories = [
    { label: 'Full Stack', icon: Code2, path: '/hackathons?category=Full+Stack' },
    { label: 'AI & ML', icon: Sparkles, path: '/hackathons?category=AI+%2F+Machine+Learning' },
    { label: 'Paid Internships', icon: Briefcase, path: '/internships' },
    { label: 'National Hackathons', icon: Award, path: '/hackathons' },
    { label: 'Remote Gigs', icon: Terminal, path: '/internships?mode=online' },
  ];

  return (
    <div className="space-y-20 pb-20">
      {/* 1. HERO SECTION */}
      <section className="relative pt-12 sm:pt-20 pb-16 overflow-hidden">
        {/* Decorative background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-blue-400/15 via-indigo-400/15 to-purple-400/15 blur-3xl -z-10 rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          {/* Top verified badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-bold animate-in fade-in slide-in-from-top-3 duration-200">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
            <span>Discover Verified Campus Opportunities Across India</span>
            <ArrowRight className="w-3.5 h-3.5 text-blue-500" />
          </div>

          {/* Hero Headline */}
          <div className="max-w-4xl mx-auto space-y-4">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.12]">
              Your Next Opportunity{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600">
                Starts Here.
              </span>
            </h1>
            <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
              Discover verified hackathons, practical internships, and technical challenges built for university students, campus tech clubs, and developers across Indian engineering colleges.
            </p>
          </div>

          {/* Central Search Form */}
          <div className="max-w-2xl mx-auto">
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
                  placeholder="Search by skill (Go, React), hackathon (SIH), or role..."
                  className="w-full text-sm text-slate-900 placeholder-slate-400 focus:outline-none py-1.5"
                />
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 rounded-xl sm:rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/25 transition-all flex items-center justify-center gap-2"
              >
                <span>Find Opportunities</span>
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

          {/* Live Trust Metrics Strip */}
          <div className="pt-8 max-w-4xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white/80 backdrop-blur p-4 rounded-2xl border border-slate-200/80 shadow-xs">
              <p className="text-2xl font-black text-slate-900">100%</p>
              <p className="text-xs font-medium text-slate-500">Verified Listings</p>
            </div>
            <div className="bg-white/80 backdrop-blur p-4 rounded-2xl border border-slate-200/80 shadow-xs">
              <p className="text-2xl font-black text-blue-600">₹25L+</p>
              <p className="text-xs font-medium text-slate-500">Prize Pools & Stipends</p>
            </div>
            <div className="bg-white/80 backdrop-blur p-4 rounded-2xl border border-slate-200/80 shadow-xs">
              <p className="text-2xl font-black text-slate-900">500+</p>
              <p className="text-xs font-medium text-slate-500">Indian Tech Campuses</p>
            </div>
            <div className="bg-white/80 backdrop-blur p-4 rounded-2xl border border-slate-200/80 shadow-xs">
              <p className="text-2xl font-black text-emerald-600">Free</p>
              <p className="text-xs font-medium text-slate-500">For All Students</p>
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
              <span>Curated & Hand-Verified</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              Featured Opportunities
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Top national hackathons and paid technical internships open for applications right now.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/hackathons')}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-blue-600 bg-white border border-slate-200 hover:border-blue-200 shadow-xs transition-colors flex items-center gap-1.5"
            >
              <span>View All Hackathons</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/internships')}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors flex items-center gap-1.5"
            >
              <span>View Internships</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Opportunity Cards Grid */}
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
      </section>

      {/* 3. HOW IT WORKS 4-STEP ROADMAP */}
      <section className="bg-gradient-to-b from-slate-100/60 to-white border-y border-slate-200/80 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
              Your Campus Roadmap
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              How CampusLaunch Powers Your Career
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              From discovering authentic campus hackathons to landing high-impact software internships.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'Discover',
                description:
                  'Filter verified hackathons and internships by your favorite tech stack (Go, React, Python), mode, and university exam schedule.',
                icon: Search,
              },
              {
                step: '02',
                title: 'Quick Apply',
                description:
                  'Submit verified applications with your GitHub proof-of-work, or navigate safely to official organizers without paying hidden fees.',
                icon: Rocket,
              },
              {
                step: '03',
                title: 'Build & Hack',
                description:
                  'Collaborate in 36-hour hackathons, prototype real MVPs, pitch to tech juries, and earn cash prizes and Pre-Placement Interviews.',
                icon: Code2,
              },
              {
                step: '04',
                title: 'Get Hired',
                description:
                  'Transition your proof-of-work into full-time offers with leading technology teams across India.',
                icon: Award,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4 hover:shadow-md transition-shadow relative"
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

      {/* 4. STUDENT RESOURCE GUIDES CALLOUT (Feature from campuslaunch.tsx) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-8 sm:p-12 relative overflow-hidden shadow-2xl">
          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-1.5 bg-blue-500/20 text-blue-300 border border-blue-500/30 text-xs font-bold px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              <span>CampusLaunch Knowledge Hub</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-white leading-tight">
              Master Hackathons & Technical Applications
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Read battle-tested guides on assembling winning 4-person hackathon teams, formatting high-impact developer resumes, and recognizing fake training scams before you apply.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/resources')}
                className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-500/25 transition-all flex items-center gap-2"
              >
                <span>Browse Student Guides</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/organizations')}
                className="px-6 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-colors"
              >
                For College Clubs & TPOs
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
