import React, { useMemo, useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  Briefcase,
  RotateCcw,
  AlertTriangle,
  ArrowRight,
  Code2,
} from 'lucide-react';
import { Opportunity, OpportunityType, OpportunityMode } from '../types';
import { OpportunityCard } from '../components/common/OpportunityCard';
import { INTERNSHIP_DOMAINS } from '../config/branding';
import { getDaysRemaining, isOpportunityExpired } from '../utils/storage';

interface DiscoveryPageProps {
  type?: OpportunityType;
  opportunities: Opportunity[];
  navigate: (path: string) => void;
  savedOpportunityIds: string[];
  onToggleSave: (opp: Opportunity) => void;
  onInitiateApply: (opp: Opportunity) => void;
  initialQuery?: string;
  initialCategory?: string;
  initialMode?: string;
}

export const DiscoveryPage: React.FC<DiscoveryPageProps> = ({
  opportunities,
  navigate,
  savedOpportunityIds,
  onToggleSave,
  onInitiateApply,
  initialQuery = '',
  initialCategory = '',
  initialMode = 'all',
}) => {
  const [search, setSearch] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedMode, setSelectedMode] = useState<string>(initialMode);
  const [selectedComp, setSelectedComp] = useState<string>('all');
  const [hideExpired, setHideExpired] = useState(true);
  const [hideSamples, setHideSamples] = useState(false);
  const [sortBy, setSortBy] = useState<'newest' | 'deadline'>('newest');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const baseOpportunities = useMemo(
    () =>
      opportunities.filter(
        (o) => o.publicationStatus === 'published' && o.approvalStatus === 'approved'
      ),
    [opportunities]
  );

  const allCategories = useMemo(() => {
    const merged = new Set<string>(INTERNSHIP_DOMAINS);
    baseOpportunities.forEach((o) => {
      if (o.category) merged.add(o.category);
    });
    return Array.from(merged);
  }, [baseOpportunities]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = baseOpportunities.filter((o) => {
      if (hideSamples && o.isSample) return false;
      if (hideExpired && isOpportunityExpired(o.registrationDeadline, o.publicationStatus)) return false;
      if (selectedCategory && o.category.toLowerCase() !== selectedCategory.toLowerCase()) return false;
      if (selectedMode !== 'all' && o.mode !== (selectedMode as OpportunityMode)) return false;
      if (selectedComp === 'paid' && o.compensationType !== 'paid') return false;
      if (selectedComp === 'unpaid' && o.compensationType === 'paid') return false;

      if (q) {
        const hay = [
          o.title,
          o.organizationName,
          o.category,
          o.description,
          o.eligibility,
          ...o.skills,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'deadline') {
      return [...list].sort((a, b) => {
        const da = getDaysRemaining(a.registrationDeadline);
        const db = getDaysRemaining(b.registrationDeadline);
        if (!da && !db) return 0;
        if (!da) return 1;
        if (!db) return -1;
        return da.days - db.days;
      });
    }
    return [...list].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [baseOpportunities, hideSamples, hideExpired, selectedCategory, selectedMode, selectedComp, search, sortBy]);

  const hasSamples = filtered.some((o) => o.isSample);

  const resetFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setSelectedMode('all');
    setSelectedComp('all');
    setHideExpired(true);
    setHideSamples(false);
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Header Banner */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/70 text-blue-700 text-xs font-semibold">
                <Briefcase className="w-3.5 h-3.5" />
                Explore Internships
              </div>
              <h1 className="text-2xl sm:text-4xl font-bold text-slate-900">
                Student Internship Directory
              </h1>
              <p className="text-xs sm:text-base text-slate-600">
                Filter by domain, skills, or work mode and apply cleanly with your resume.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => navigate('/apply')}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold transition-colors"
              >
                Apply Now
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/build-project')}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 hover:border-blue-400 text-slate-800 text-xs sm:text-sm font-semibold transition-colors"
              >
                <Code2 className="w-4 h-4 text-blue-600" />
                Build Project
              </button>
            </div>
          </div>

          {/* Search + Mobile Filter Toggle */}
          <div className="mt-6 flex gap-2 items-center">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="discovery-search"
                name="search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, skill, or org..."
                aria-label="Search internships"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowMobileFilters((v) => !v)}
              className="md:hidden inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 shrink-0"
              aria-expanded={showMobileFilters}
            >
              <SlidersHorizontal className="w-4 h-4 text-blue-600" />
              Filters
            </button>
          </div>

          {/* Select Controls (Always visible md+, collapsible on mobile) */}
          <div className={`${showMobileFilters ? 'grid' : 'hidden'} md:grid grid-cols-1 md:grid-cols-12 gap-3 mt-3`}>
            <div className="md:col-span-5">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="Filter by domain"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All 14 Domains</option>
                {allCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={selectedMode}
                onChange={(e) => setSelectedMode(e.target.value)}
                aria-label="Filter by work mode"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Work Modes</option>
                <option value="online">Remote</option>
                <option value="hybrid">Hybrid</option>
                <option value="offline">On-site</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={selectedComp}
                onChange={(e) => setSelectedComp(e.target.value)}
                aria-label="Filter by compensation"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">Any Stipend Status</option>
                <option value="paid">Confirmed Stipend</option>
                <option value="unpaid">Learning / Unpaid / Unspecified</option>
              </select>
            </div>

            <div className="md:col-span-1">
              <button
                type="button"
                onClick={resetFilters}
                title="Reset filters"
                className="w-full h-full min-h-[42px] inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 text-xs font-semibold"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Horizontal Swipeable Domain Strip on Mobile, Wrapped on Desktop */}
          <div className="mt-4 flex overflow-x-auto no-scrollbar sm:flex-wrap gap-2 pb-1">
            <button
              type="button"
              onClick={() => setSelectedCategory('')}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                selectedCategory === ''
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All Domains
            </button>
            {INTERNSHIP_DOMAINS.map((domain) => (
              <button
                key={domain}
                type="button"
                onClick={() => setSelectedCategory(selectedCategory === domain ? '' : domain)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  selectedCategory.toLowerCase() === domain.toLowerCase()
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {domain}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-slate-600">
            Showing <strong className="text-slate-900">{filtered.length}</strong> internship
            {filtered.length === 1 ? ' listing' : ' listings'}
            {selectedCategory ? ` in ${selectedCategory}` : ''}
          </p>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={hideExpired}
                onChange={(e) => setHideExpired(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              Hide closed deadlines
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={hideSamples}
                onChange={(e) => setHideSamples(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              Hide sample previews
            </label>
            <div className="inline-flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'newest' | 'deadline')}
                aria-label="Sort listings"
                className="bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs text-slate-700"
              >
                <option value="newest">Newest First</option>
                <option value="deadline">Closest Deadline</option>
              </select>
            </div>
          </div>
        </div>

        {hasSamples && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p>
              Listings marked <strong>Sample Preview</strong> demonstrate format and application workflow. Real vacancies from partner organizations do not carry the Sample Preview label.
            </p>
          </div>
        )}

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((opp) => (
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
          <div className="rounded-3xl bg-white border border-slate-200 p-12 text-center max-w-2xl mx-auto space-y-4 shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
              <Briefcase className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">No Matching Internships Found</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {baseOpportunities.length === 0
                ? 'There are currently no published internships matching live review criteria. We never list unverified or fabricated roles. You can submit a general internship application profile or request practical project mentorship.'
                : 'Try adjusting your domain filter, work mode, or search query to see more listings.'}
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {(search || selectedCategory || selectedMode !== 'all' || selectedComp !== 'all' || hideSamples) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-semibold"
                >
                  Clear All Filters
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('/apply')}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
              >
                Submit Internship Application
              </button>
              <button
                type="button"
                onClick={() => navigate('/build-project')}
                className="px-5 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-sm font-semibold"
              >
                Build a Project With Mentors
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
