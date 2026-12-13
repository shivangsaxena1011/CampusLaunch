import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  SlidersHorizontal,
  Code2,
  Briefcase,
  MapPin,
  Calendar,
  Sparkles,
  X,
  RotateCcw,
} from 'lucide-react';
import { Opportunity, OpportunityType, OpportunityMode } from '../types';
import { OpportunityCard } from '../components/common/OpportunityCard';
import { isOpportunityExpired, getDaysRemaining } from '../utils/storage';

interface DiscoveryPageProps {
  type: OpportunityType; // 'hackathon' | 'internship'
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
  type,
  opportunities,
  navigate,
  savedOpportunityIds,
  onToggleSave,
  onInitiateApply,
  initialQuery = '',
  initialCategory = '',
  initialMode = 'all',
}) => {
  const isHackathon = type === 'hackathon';

  // Filters State
  const [search, setSearch] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedMode, setSelectedMode] = useState<string>(initialMode);
  const [compensationFilter, setCompensationFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'closing_soon'>('open');
  const [sortBy, setSortBy] = useState<'deadline_asc' | 'created_desc' | 'featured'>('deadline_asc');
  const [visibleCount, setVisibleCount] = useState<number>(9);

  // Available Categories for this type
  const categories = useMemo(() => {
    const list = opportunities
      .filter((o) => o.type === type && o.approvalStatus === 'approved')
      .map((o) => o.category);
    return Array.from(new Set(list));
  }, [opportunities, type]);

  // Filtered & Sorted Opportunities
  const filtered = useMemo(() => {
    return opportunities
      .filter((opp) => {
        if (opp.type !== type) return false;
        if (opp.approvalStatus !== 'approved' && opp.publicationStatus !== 'published') return false;

        // Search text matching (title, org, skills, description)
        if (search.trim()) {
          const q = search.toLowerCase();
          const matchTitle = opp.title.toLowerCase().includes(q);
          const matchOrg = opp.organizationName.toLowerCase().includes(q);
          const matchSkills = opp.skills.some((s) => s.toLowerCase().includes(q));
          const matchDesc = opp.description.toLowerCase().includes(q);
          if (!matchTitle && !matchOrg && !matchSkills && !matchDesc) return false;
        }

        // Category filter
        if (selectedCategory && opp.category !== selectedCategory) {
          return false;
        }

        // Mode filter
        if (selectedMode !== 'all' && opp.mode !== selectedMode) {
          return false;
        }

        // Compensation filter (for internships)
        if (!isHackathon && compensationFilter !== 'all') {
          if (compensationFilter === 'paid' && opp.compensationType !== 'paid') return false;
          if (compensationFilter === 'stipend' && opp.compensationType !== 'stipend') return false;
          if (compensationFilter === 'unpaid' && opp.compensationType !== 'unpaid') return false;
        }

        // Status filter
        const expired = isOpportunityExpired(opp.registrationDeadline, opp.publicationStatus);
        if (statusFilter === 'open' && expired) {
          return false;
        }
        if (statusFilter === 'closing_soon') {
          if (expired) return false;
          const rem = getDaysRemaining(opp.registrationDeadline);
          if (!rem || rem.days > 5) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'featured') {
          if (a.featuredStatus && !b.featuredStatus) return -1;
          if (!a.featuredStatus && b.featuredStatus) return 1;
        }
        if (sortBy === 'deadline_asc') {
          return new Date(a.registrationDeadline).getTime() - new Date(b.registrationDeadline).getTime();
        }
        if (sortBy === 'created_desc') {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        return 0;
      });
  }, [opportunities, type, search, selectedCategory, selectedMode, statusFilter, sortBy]);

  const visibleItems = filtered.slice(0, visibleCount);

  const resetFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setSelectedMode('all');
    setCompensationFilter('all');
    setStatusFilter('open');
    setSortBy('deadline_asc');
  };

  const hasActiveFilters =
    Boolean(search) ||
    Boolean(selectedCategory) ||
    selectedMode !== 'all' ||
    compensationFilter !== 'all' ||
    statusFilter !== 'open';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-8 sm:p-10 rounded-3xl relative overflow-hidden shadow-xl">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-1.5 bg-blue-500/20 text-blue-300 border border-blue-500/30 text-xs font-bold px-3 py-1 rounded-full">
            {isHackathon ? <Code2 className="w-3.5 h-3.5" /> : <Briefcase className="w-3.5 h-3.5" />}
            <span>{isHackathon ? 'Competitions & Hackathons Hub' : 'Verified Internships Hub'}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white">
            {isHackathon ? 'Discover College Hackathons' : 'Explore Practical Internships'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {isHackathon
              ? 'Find national hackathons, 36-hour code challenges, and algorithmic contests offering prize pools, Pre-Placement Interviews, and venture grants across India.'
              : 'Browse transparent software engineering, AI research, and product development internships with verified monthly stipends and genuine learning mentors.'}
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${isHackathon ? 'hackathons' : 'internships'} by title, skills, or organizer...`}
              className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600 bg-slate-50/50"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick Dropdown Selectors */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Category Dropdown */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="text-xs font-semibold px-3 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-600 text-slate-700"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            {/* Mode Dropdown */}
            <select
              value={selectedMode}
              onChange={(e) => setSelectedMode(e.target.value)}
              className="text-xs font-semibold px-3 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-600 text-slate-700"
            >
              <option value="all">All Modes</option>
              <option value="online">Virtual / Online</option>
              <option value="offline">In-Person / Onsite</option>
              <option value="hybrid">Hybrid</option>
            </select>

            {/* Compensation Dropdown (Internships only) */}
            {!isHackathon && (
              <select
                value={compensationFilter}
                onChange={(e) => setCompensationFilter(e.target.value)}
                className="text-xs font-semibold px-3 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-600 text-slate-700"
              >
                <option value="all">All Compensation</option>
                <option value="paid">Paid Salary</option>
                <option value="stipend">Monthly Stipend</option>
                <option value="unpaid">Unpaid / Academic</option>
              </select>
            )}

            {/* Status Dropdown */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="text-xs font-semibold px-3 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-600 text-slate-700"
            >
              <option value="open">Open for Registration</option>
              <option value="closing_soon">Closing Soon (≤ 5 Days)</option>
              <option value="all">All (Including Closed)</option>
            </select>

            {/* Sort Selector */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="text-xs font-semibold px-3 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-600 text-slate-700"
            >
              <option value="deadline_asc">Deadline (Soonest)</option>
              <option value="created_desc">Recently Added</option>
              <option value="featured">Featured First</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="p-2.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors border border-slate-200"
                title="Reset All Filters"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Results Counter & Active Tags */}
        <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
          <p>
            Showing <strong className="text-slate-800">{filtered.length}</strong> verified{' '}
            {isHackathon ? 'hackathons' : 'internships'}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-blue-600 hover:underline font-semibold"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Grid or Empty State */}
      {visibleItems.length > 0 ? (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleItems.map((opp) => (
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

          {/* Load More Button */}
          {visibleCount < filtered.length && (
            <div className="text-center pt-4">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 6)}
                className="px-6 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-xs transition-all"
              >
                Load More Opportunities ({filtered.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Search className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-800">No matching opportunities found</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              We couldn't find any {isHackathon ? 'hackathons' : 'internships'} matching your current filters. Try relaxing your search terms or view all opportunities.
            </p>
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-500/20"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
};
