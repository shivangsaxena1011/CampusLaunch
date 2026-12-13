import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Share2,
  Flag,
  ExternalLink,
  ChevronRight,
  Users,
  Briefcase,
  IndianRupee,
  Building2,
  ShieldCheck,
  AlertCircle,
  AlertTriangle,
  Check,
  Sparkles,
} from 'lucide-react';
import { Opportunity, UserAccount, UserProfile, Application } from '../types';
import {
  formatDateIN,
  formatInternshipStipend,
  getDaysRemaining,
  isOpportunityExpired,
  safeExternalHref,
  safeHostname,
} from '../utils/storage';

interface OpportunityDetailPageProps {
  opportunity?: Opportunity;
  navigate: (path: string) => void;
  currentUser: UserAccount | null;
  currentProfile: UserProfile | null;
  userApplications: Application[];
  isSaved: boolean;
  onToggleSave: () => void;
  onInitiateApply: (opp: Opportunity) => void;
  onOpenReportModal: (opp: Opportunity) => void;
  notify: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const OpportunityDetailPage: React.FC<OpportunityDetailPageProps> = ({
  opportunity,
  navigate,
  currentUser,
  userApplications,
  isSaved,
  onToggleSave,
  onInitiateApply,
  onOpenReportModal,
  notify,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);

  if (!opportunity) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 bg-blue-50 rounded-2xl text-blue-600 flex items-center justify-center mx-auto">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Internship Not Found</h1>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          This listing may have concluded, been removed by the organization, or moved to another URL.
        </p>
        <button
          type="button"
          onClick={() => navigate('/internships')}
          className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold"
        >
          Browse All Internships
        </button>
      </div>
    );
  }

  const expired = isOpportunityExpired(opportunity.registrationDeadline, opportunity.publicationStatus);
  const remaining = getDaysRemaining(opportunity.registrationDeadline);
  const hasApplied = Boolean(
    currentUser && userApplications.some((a) => a.opportunityId === opportunity.id)
  );
  const isGenuinelyVerified = opportunity.organizerVerified && Boolean(opportunity.lastVerifiedAt);
  const stipend = formatInternshipStipend(opportunity.compensationType, opportunity.compensationDetails);
  const modeLabel =
    opportunity.mode === 'online' ? 'Remote' : opportunity.mode === 'hybrid' ? 'Hybrid' : 'On-site';

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/internships/${opportunity.slug}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      notify('Internship link copied to clipboard.', 'success');
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      notify(shareUrl, 'info');
    }
  };

  const handlePrimaryApply = () => {
    if (opportunity.applicationType === 'internal') {
      navigate(`/internships/${opportunity.slug}/apply`);
      return;
    }
    onInitiateApply(opportunity);
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-16">
      {/* Breadcrumb Bar */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
          <nav className="flex items-center gap-2 text-xs text-slate-500" aria-label="Breadcrumb">
            <button type="button" onClick={() => navigate('/')} className="hover:text-blue-600">
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5" />
            <button type="button" onClick={() => navigate('/internships')} className="hover:text-blue-600">
              Internships
            </button>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-slate-900 font-medium truncate max-w-[220px] sm:max-w-md">
              {opportunity.title}
            </span>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
              {copiedLink ? 'Copied' : 'Share'}
            </button>
            <button
              type="button"
              onClick={onToggleSave}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                isSaved
                  ? 'border-blue-200 bg-blue-50 text-blue-700'
                  : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
              }`}
            >
              {isSaved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
              {isSaved ? 'Saved' : 'Save'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Details Column */}
        <div className="lg:col-span-8 space-y-6">
          {opportunity.isSample && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-900">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Sample Showcase Listing</p>
                <p className="mt-0.5">
                  This record illustrates how CampusLaunch internship details appear. It does not represent an open corporate seat.
                </p>
              </div>
            </div>
          )}

          {/* Main Header Card */}
          <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-100 text-xs font-semibold">
                {opportunity.category}
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                {modeLabel}
              </span>
              {isGenuinelyVerified && !opportunity.isSample && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Verified Organization
                </span>
              )}
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
                {opportunity.title}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                  <Building2 className="w-4 h-4 text-blue-600" />
                  {opportunity.organizationName}
                </span>
                {opportunity.location && (
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    {opportunity.location}
                  </span>
                )}
              </div>
            </div>

            <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
              {opportunity.description}
            </p>

            {/* Skills */}
            {opportunity.skills.length > 0 && (
              <div className="pt-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                  Required &amp; Preferred Skills
                </h2>
                <div className="flex flex-wrap gap-2">
                  {opportunity.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1 rounded-lg bg-blue-50/70 border border-blue-100 text-blue-800 text-xs font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Structured Sections */}
          {(opportunity.responsibilities || opportunity.requirements || opportunity.problemStatement) && (
            <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
              {opportunity.problemStatement && (
                <div>
                  <h2 className="text-lg font-bold text-slate-900 mb-2">Role Focus &amp; Scope</h2>
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {opportunity.problemStatement}
                  </p>
                </div>
              )}

              {opportunity.responsibilities && (
                <div>
                  <h2 className="text-lg font-bold text-slate-900 mb-2">Key Responsibilities</h2>
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {opportunity.responsibilities}
                  </p>
                </div>
              )}

              {opportunity.requirements && (
                <div>
                  <h2 className="text-lg font-bold text-slate-900 mb-2">Candidate Requirements</h2>
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {opportunity.requirements}
                  </p>
                </div>
              )}
            </div>
          )}

          {(opportunity.learningOutcomes || opportunity.mentorshipDetails) && (
            <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
              {opportunity.learningOutcomes && (
                <div>
                  <h2 className="text-lg font-bold text-slate-900 mb-2 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-blue-600" />
                    What You Will Learn
                  </h2>
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {opportunity.learningOutcomes}
                  </p>
                </div>
              )}
              {opportunity.mentorshipDetails && (
                <div>
                  <h2 className="text-lg font-bold text-slate-900 mb-2">Mentorship &amp; Support</h2>
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {opportunity.mentorshipDetails}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Application Sidebar */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-5">
            <h2 className="text-base font-bold text-slate-900">Internship Snapshot</h2>

            <dl className="space-y-3.5 text-sm">
              <div className="flex items-start justify-between gap-3">
                <dt className="text-slate-500 flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-blue-500" /> Domain
                </dt>
                <dd className="font-semibold text-slate-900 text-right">{opportunity.category}</dd>
              </div>

              <div className="flex items-start justify-between gap-3">
                <dt className="text-slate-500 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-blue-500" /> Work Mode
                </dt>
                <dd className="font-semibold text-slate-900 text-right">{modeLabel}</dd>
              </div>

              {opportunity.duration && (
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-slate-500 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-indigo-500" /> Duration
                  </dt>
                  <dd className="font-semibold text-slate-900 text-right">{opportunity.duration}</dd>
                </div>
              )}

              <div className="flex items-start justify-between gap-3">
                <dt className="text-slate-500 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-500" /> Eligibility
                </dt>
                <dd className="font-semibold text-slate-900 text-right">
                  {opportunity.eligibility || 'College students & freshers'}
                </dd>
              </div>

              {stipend.confirmed && (
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-slate-500 flex items-center gap-2">
                    <IndianRupee className="w-4 h-4 text-emerald-600" /> Stipend
                  </dt>
                  <dd className="font-semibold text-emerald-700 text-right">{stipend.label}</dd>
                </div>
              )}

              {opportunity.openingsCount && opportunity.openingsCount > 0 ? (
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-slate-500 flex items-center gap-2">
                    <Users className="w-4 h-4 text-blue-500" /> Openings
                  </dt>
                  <dd className="font-semibold text-slate-900 text-right">
                    {opportunity.openingsCount} confirmed
                  </dd>
                </div>
              ) : null}

              {opportunity.registrationDeadline && (
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-slate-500 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-500" /> Deadline
                  </dt>
                  <dd className="font-semibold text-slate-900 text-right">
                    {formatDateIN(opportunity.registrationDeadline)}
                    {remaining && remaining.days >= 0 && !expired && (
                      <span className="block text-[11px] text-blue-600">
                        {remaining.text}
                      </span>
                    )}
                  </dd>
                </div>
              )}
            </dl>

            <div className="pt-2 space-y-2.5">
              {hasApplied ? (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Already Applied — Track in Dashboard
                </div>
              ) : (
                <button
                  type="button"
                  disabled={expired}
                  onClick={handlePrimaryApply}
                  className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-slate-300 disabled:to-slate-300 text-white text-sm font-bold shadow-md shadow-blue-600/20 flex items-center justify-center gap-2 transition-all"
                >
                  {expired
                    ? 'Applications Closed'
                    : opportunity.applicationType === 'external'
                    ? 'Continue to External Portal'
                    : 'Apply for This Internship'}
                  {!expired && opportunity.applicationType === 'external' && <ExternalLink className="w-4 h-4" />}
                </button>
              )}

              {opportunity.sourceUrl && safeExternalHref(opportunity.sourceUrl) && (
                <a
                  href={safeExternalHref(opportunity.sourceUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5"
                >
                  Official Source ({safeHostname(opportunity.sourceUrl)})
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>See inaccurate info?</span>
              <button
                type="button"
                onClick={() => onOpenReportModal(opportunity)}
                className="inline-flex items-center gap-1 text-rose-600 hover:text-rose-700 font-medium"
              >
                <Flag className="w-3.5 h-3.5" />
                Report Listing
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
