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
  Sparkles,
  Users,
  Briefcase,
  Code2,
  IndianRupee,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { Opportunity } from '../../types';
import { formatDateIN, getDaysRemaining, isOpportunityExpired } from '../../utils/storage';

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

  const detailPath =
    opportunity.type === 'hackathon'
      ? `/hackathons/${opportunity.slug}`
      : `/internships/${opportunity.slug}`;

  // Strict verification criteria: must be vetted, have a verification date, and not just exist
  const isGenuinelyVerified =
    opportunity.organizerVerified && Boolean(opportunity.lastVerifiedAt);

  return (
    <div
      className={`group bg-white rounded-2xl border transition-all duration-200 flex flex-col justify-between overflow-hidden relative ${
        opportunity.featuredStatus
          ? 'border-blue-200 shadow-md shadow-blue-500/5 hover:border-blue-400 hover:shadow-xl hover:shadow-blue-500/10'
          : 'border-slate-200/80 shadow-sm hover:border-slate-300 hover:shadow-lg'
      }`}
    >
      {/* Top Banner: Distinguish Sample Demo Data vs Real Production Listing */}
      {opportunity.isSample ? (
        <div className="bg-amber-500 text-slate-950 text-[10px] font-bold px-3 py-0.5 flex items-center justify-between">
          <span className="flex items-center gap-1 uppercase tracking-wider">
            <AlertTriangle className="w-3 h-3 text-slate-950" /> Sample / Demo Record
          </span>
          <span className="text-[9px] font-semibold opacity-90">Test Data Only</span>
        </div>
      ) : opportunity.featuredStatus ? (
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white text-[10px] font-bold px-3 py-1 flex items-center justify-between">
          <span className="flex items-center gap-1 uppercase tracking-wider">
            <Sparkles className="w-3 h-3" /> Featured Opportunity
          </span>
          <span className="text-[10px] font-medium opacity-90">Verified Partner</span>
        </div>
      ) : null}

      {/* Card Main Body */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col">
        {/* Header: Organization & Bookmark Action */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shadow-xs ${
                opportunity.type === 'hackathon'
                  ? 'bg-gradient-to-br from-amber-500 to-orange-600 text-white'
                  : 'bg-gradient-to-br from-blue-600 to-indigo-700 text-white'
              }`}
            >
              {opportunity.type === 'hackathon' ? (
                <Code2 className="w-5 h-5" />
              ) : (
                <Briefcase className="w-5 h-5" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-bold text-slate-700">{opportunity.organizationName}</span>

                {/* Only display Verified checkmark if strict criteria are met */}
                {isGenuinelyVerified ? (
                  <span
                    className="inline-flex items-center gap-0.5 text-blue-600"
                    title={`Verified Partner: Identity and compensation checked on ${formatDateIN(opportunity.lastVerifiedAt)}`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 fill-blue-50" />
                  </span>
                ) : (
                  <span
                    className="text-[9px] font-semibold text-slate-400 bg-slate-100 px-1.5 py-0.2 rounded"
                    title="Community submission awaiting formal document verification"
                  >
                    Community
                  </span>
                )}
              </div>
              <span className="text-[11px] font-medium text-slate-400 capitalize">
                {opportunity.category}
              </span>
            </div>
          </div>

          {/* Bookmark Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave();
            }}
            className={`p-2 rounded-xl border transition-all ${
              isSaved
                ? 'bg-blue-50 border-blue-200 text-blue-600'
                : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-100'
            }`}
            title={isSaved ? 'Remove from Saved' : 'Save Opportunity'}
            aria-label={isSaved ? 'Remove from Saved' : 'Save Opportunity'}
          >
            {isSaved ? <BookmarkCheck className="w-4 h-4 fill-blue-600" /> : <Bookmark className="w-4 h-4" />}
          </button>
        </div>

        {/* Opportunity Title */}
        <h3
          onClick={() => navigate(detailPath)}
          className="text-base sm:text-lg font-bold text-slate-900 leading-snug line-clamp-2 hover:text-blue-600 transition-colors cursor-pointer mb-2.5"
        >
          {opportunity.title}
        </h3>

        {/* Short Description */}
        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4 flex-1">
          {opportunity.description}
        </p>

        {/* Key Metrics: Compensation / Mode / Team / Deadline */}
        <div className="grid grid-cols-2 gap-2 text-xs mb-4">
          {/* Compensation or Prize */}
          <div className="bg-emerald-50/70 border border-emerald-100/80 rounded-xl px-2.5 py-1.5 flex items-center gap-1.5 text-emerald-800">
            <IndianRupee className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="font-bold truncate text-[11px] sm:text-xs">
              {opportunity.compensationDetails || 'Certificate & Perks'}
            </span>
          </div>

          {/* Mode & Location */}
          <div className="bg-slate-50 border border-slate-100 rounded-xl px-2.5 py-1.5 flex items-center gap-1.5 text-slate-700">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="font-medium truncate capitalize text-[11px] sm:text-xs">
              {opportunity.mode} • {opportunity.location.split(',')[0]}
            </span>
          </div>

          {/* Team Size or Duration */}
          <div className="bg-slate-50 border border-slate-100 rounded-xl px-2.5 py-1.5 flex items-center gap-1.5 text-slate-700">
            {opportunity.type === 'hackathon' ? (
              <>
                <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="font-medium truncate text-[11px] sm:text-xs">
                  {opportunity.teamSize || '1-4 Members'}
                </span>
              </>
            ) : (
              <>
                <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="font-medium truncate text-[11px] sm:text-xs">
                  {opportunity.duration || 'Flexible'}
                </span>
              </>
            )}
          </div>

          {/* Deadline Countdown */}
          <div
            className={`rounded-xl px-2.5 py-1.5 flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold ${
              expired
                ? 'bg-rose-50 text-rose-700 border border-rose-100'
                : remaining?.urgent
                ? 'bg-amber-50 text-amber-700 border border-amber-200 animate-pulse'
                : 'bg-blue-50 text-blue-700 border border-blue-100'
            }`}
          >
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              {remaining ? remaining.text : `Deadline: ${formatDateIN(opportunity.registrationDeadline)}`}
            </span>
          </div>
        </div>

        {/* Skill Badges */}
        <div className="flex flex-wrap gap-1.5 mb-2">
          {opportunity.skills.slice(0, 3).map((skill) => (
            <span
              key={skill}
              className="text-[10px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md"
            >
              {skill}
            </span>
          ))}
          {opportunity.skills.length > 3 && (
            <span className="text-[10px] font-medium text-slate-400 px-1 py-0.5">
              +{opportunity.skills.length - 3} more
            </span>
          )}
        </div>
      </div>

      {/* Card Footer Actions */}
      <div className="px-5 py-3.5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(detailPath)}
          className="text-xs font-bold text-slate-600 hover:text-blue-600 flex items-center gap-1 transition-colors"
        >
          <span>View Details</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>

        {expired ? (
          <span className="text-xs font-semibold text-slate-400 bg-slate-200 px-3 py-1.5 rounded-xl">
            Closed
          </span>
        ) : (
          <button
            type="button"
            onClick={() => onInitiateApply(opportunity)}
            className="px-4 py-1.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-500/20 transition-all flex items-center gap-1.5 group-hover:scale-[1.02]"
          >
            <span>{opportunity.applicationType === 'external' ? 'Apply on Portal' : 'Quick Apply'}</span>
            {opportunity.applicationType === 'external' ? (
              <ExternalLink className="w-3 h-3" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5" />
            )}
          </button>
        )}
      </div>
    </div>
  );
};
