import React from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  Users,
  IndianRupee,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { Opportunity } from '../../types';
import { formatDateIN, formatInternshipStipend, getDaysRemaining, isOpportunityExpired } from '../../utils/storage';

interface OpportunityCardProps {
  opportunity: Opportunity;
  navigate: (path: string) => void;
  isSaved: boolean;
  onToggleSave: () => void;
  onInitiateApply: (opp: Opportunity) => void;
}

export const OpportunityCard: React.FC<OpportunityCardProps> = ({
  opportunity,
  navigate,
  isSaved,
  onToggleSave,
  onInitiateApply,
}) => {
  const expired = isOpportunityExpired(opportunity.registrationDeadline, opportunity.publicationStatus);
  const remaining = getDaysRemaining(opportunity.registrationDeadline);
  const detailPath = `/internships/${opportunity.slug}`;

  const isGenuinelyVerified = opportunity.organizerVerified && Boolean(opportunity.lastVerifiedAt);
  const stipend = formatInternshipStipend(opportunity.compensationType, opportunity.compensationDetails);

  const modeLabel =
    opportunity.mode === 'online' ? 'Remote' : opportunity.mode === 'hybrid' ? 'Hybrid' : 'On-site';

  return (
    <article
      className={`group rounded-2xl border bg-white p-5 sm:p-6 flex flex-col justify-between transition-all shadow-sm hover:shadow-lg hover:shadow-blue-950/5 ${
        expired
          ? 'border-slate-200 bg-slate-50/70 opacity-85'
          : 'border-slate-200/90 hover:border-blue-300'
      }`}
    >
      <div>
        {/* Top Row: Domain + Status + Bookmark */}
        <div className="flex items-start justify-between gap-2 mb-3.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-100">
              {opportunity.category}
            </span>

            {opportunity.isSample && (
              <span
                title="Sample showcase listing — clearly separated from published vacancies"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200"
              >
                <AlertTriangle className="w-3 h-3" />
                Sample Preview
              </span>
            )}

            {isGenuinelyVerified && !opportunity.isSample && (
              <span
                title={`Verified Partner${opportunity.lastVerifiedAt ? ` on ${formatDateIN(opportunity.lastVerifiedAt)}` : ''}`}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"
              >
                <CheckCircle2 className="w-3 h-3" />
                Verified
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave();
            }}
            aria-label={isSaved ? 'Remove from saved internships' : 'Save internship'}
            className={`p-2 rounded-lg transition-colors ${
              isSaved
                ? 'bg-blue-50 text-blue-600'
                : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
            }`}
          >
            {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
          </button>
        </div>

        {/* Title & Organization */}
        <button
          type="button"
          onClick={() => navigate(detailPath)}
          className="text-left w-full group/title"
        >
          <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover/title:text-blue-700 transition-colors leading-snug line-clamp-2">
            {opportunity.title}
          </h3>
        </button>

        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 mt-1.5">
          <span>{opportunity.organizationName}</span>
          {!isGenuinelyVerified && !opportunity.isSample && (
            <span className="inline-flex items-center gap-0.5 text-[10px] text-slate-400">
              <ShieldCheck className="w-3 h-3" /> Listing
            </span>
          )}
        </div>

        <p className="mt-3 text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
          {opportunity.description}
        </p>

        {/* Required Skills */}
        {opportunity.skills.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {opportunity.skills.slice(0, 4).map((skill) => (
              <span
                key={skill}
                className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium"
              >
                {skill}
              </span>
            ))}
            {opportunity.skills.length > 4 && (
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[11px] font-medium">
                +{opportunity.skills.length - 4}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Bottom Metadata + Actions */}
      <div className="mt-5 pt-4 border-t border-slate-100 space-y-3.5">
        <div className="grid grid-cols-2 gap-y-2 gap-x-3 text-xs text-slate-600">
          <div className="flex items-center gap-1.5 truncate">
            <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0" />
            <span className="truncate">
              {modeLabel}
              {opportunity.location && opportunity.mode !== 'online' ? ` · ${opportunity.location}` : ''}
            </span>
          </div>

          {opportunity.duration ? (
            <div className="flex items-center gap-1.5 truncate">
              <Clock className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              <span className="truncate">{opportunity.duration}</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 truncate">
              <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{opportunity.eligibility || 'College Students'}</span>
            </div>
          )}

          {stipend.confirmed && (
            <div className="flex items-center gap-1.5 truncate text-emerald-700 font-medium">
              <IndianRupee className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{stipend.label}</span>
            </div>
          )}

          {opportunity.openingsCount && opportunity.openingsCount > 0 ? (
            <div className="flex items-center gap-1.5 truncate">
              <Users className="w-3.5 h-3.5 text-blue-500 shrink-0" />
              <span>
                {opportunity.openingsCount} {opportunity.openingsCount === 1 ? 'opening' : 'openings'}
              </span>
            </div>
          ) : null}

          {opportunity.registrationDeadline && (
            <div className="col-span-2 flex items-center gap-1.5 text-xs">
              <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>
                Apply by <strong className="text-slate-800">{formatDateIN(opportunity.registrationDeadline)}</strong>
                {remaining && remaining.days >= 0 && !expired && (
                  <span className="ml-1.5 text-blue-600 font-semibold">
                    ({remaining.text})
                  </span>
                )}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => navigate(detailPath)}
            className="flex-1 inline-flex items-center justify-center gap-1 px-3.5 py-2.5 rounded-xl border border-slate-200 hover:border-blue-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
          >
            View Details
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            disabled={expired}
            onClick={() => onInitiateApply(opportunity)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-500 text-white text-xs font-semibold transition-colors"
          >
            {expired ? 'Closed' : opportunity.applicationType === 'external' ? 'External Apply' : 'Apply Now'}
            {!expired && opportunity.applicationType === 'external' && <ExternalLink className="w-3 h-3" />}
          </button>
        </div>
      </div>
    </article>
  );
};
