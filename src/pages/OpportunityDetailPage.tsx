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
  Sparkles,
  Users,
  Briefcase,
  Code2,
  IndianRupee,
  Building2,
  ShieldCheck,
  FileText,
  AlertCircle,
  AlertTriangle,
  Check,
} from 'lucide-react';
import { Opportunity, UserAccount, UserProfile, Application } from '../types';
import { formatDateIN, getDaysRemaining, isOpportunityExpired, safeExternalHref, safeHostname } from '../utils/storage';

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
  currentProfile,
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
        <div className="w-16 h-16 bg-slate-100 rounded-3xl text-slate-400 flex items-center justify-center mx-auto">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-black text-slate-900">Opportunity Not Found</h2>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          This listing may have been concluded, updated, or removed by the organizing committee.
        </p>
        <button
          type="button"
          onClick={() => navigate('/hackathons')}
          className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold shadow-md shadow-blue-500/20"
        >
          Explore All Opportunities
        </button>
      </div>
    );
  }

  const isHackathon = opportunity.type === 'hackathon';
  const expired = isOpportunityExpired(opportunity.registrationDeadline, opportunity.publicationStatus);
  const remaining = getDaysRemaining(opportunity.registrationDeadline);

  const existingApplication = userApplications.find(
    (a) => a.opportunityId === opportunity.id && a.status !== 'Withdrawn'
  );

  const isGenuinelyVerified =
    opportunity.organizerVerified && Boolean(opportunity.lastVerifiedAt);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    notify('Link copied to clipboard!', 'info');
    setTimeout(() => setCopiedLink(false), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Sample Data Warning Alert if isSample is true */}
      {opportunity.isSample && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3 text-amber-900 text-xs">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-bold">Sample Demonstration Listing</p>
            <p className="text-amber-800 text-[11px] leading-relaxed">
              This record is designated as sample data for platform demonstration purposes. Do not submit personal documents to it.
            </p>
          </div>
        </div>
      )}

      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-slate-500">
        <button type="button" onClick={() => navigate('/')} className="hover:text-slate-800">
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
        <button
          type="button"
          onClick={() => navigate(isHackathon ? '/hackathons' : '/internships')}
          className="hover:text-slate-800 capitalize"
        >
          {isHackathon ? 'Hackathons' : 'Internships'}
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
        <span className="text-slate-800 font-semibold truncate max-w-xs">{opportunity.title}</span>
      </nav>

      {/* Main Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-4 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                  isHackathon ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                }`}
              >
                {opportunity.type}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full">
                {opportunity.category}
              </span>
              {opportunity.featuredStatus && (
                <span className="text-[10px] font-bold uppercase tracking-wider bg-purple-100 text-purple-800 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Featured
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 leading-tight">
              {opportunity.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
              <div className="flex items-center gap-1.5 font-bold text-slate-800">
                <Building2 className="w-4 h-4 text-slate-400" />
                <span>{opportunity.organizationName}</span>

                {isGenuinelyVerified && (
                  <span
                    className="inline-flex items-center text-blue-600"
                    title={`Verified Partner: Identity and compensation checked on ${formatDateIN(opportunity.lastVerifiedAt)}`}
                  >
                    <CheckCircle2 className="w-4 h-4 text-blue-600 fill-blue-50" />
                  </span>
                )}
              </div>
              <span>•</span>
              <div className="flex items-center gap-1 capitalize">
                <MapPin className="w-4 h-4 text-slate-400" />
                <span>{opportunity.mode} ({opportunity.location})</span>
              </div>
            </div>
          </div>

          {/* Action Buttons Top */}
          <div className="flex items-center gap-2 self-start">
            <button
              type="button"
              onClick={onToggleSave}
              className={`p-2.5 rounded-2xl border transition-all ${
                isSaved
                  ? 'bg-blue-50 border-blue-200 text-blue-600 shadow-xs'
                  : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
              }`}
              title={isSaved ? 'Saved to Dashboard' : 'Save Opportunity'}
            >
              {isSaved ? <BookmarkCheck className="w-5 h-5 fill-blue-600" /> : <Bookmark className="w-5 h-5" />}
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="p-2.5 rounded-2xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 transition-colors"
              title="Share listing"
            >
              {copiedLink ? <Check className="w-5 h-5 text-emerald-600" /> : <Share2 className="w-5 h-5" />}
            </button>

            <button
              type="button"
              onClick={() => onOpenReportModal(opportunity)}
              className="p-2.5 rounded-2xl border border-slate-200 bg-white text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
              title="Report suspicious listing"
            >
              <Flag className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 4-Box Key Highlights Ribbon */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-slate-100 text-xs">
          <div className="p-3.5 bg-emerald-50/70 border border-emerald-100 rounded-2xl">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block mb-0.5">
              {isHackathon ? 'Prize Pool / Rewards' : 'Monthly Stipend'}
            </span>
            <p className="text-sm font-black text-emerald-950 flex items-center gap-1">
              <IndianRupee className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{opportunity.compensationDetails || 'Certificate of Merit'}</span>
            </p>
          </div>

          <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-2xl">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-0.5">
              Registration Deadline
            </span>
            <p className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
              <span>{formatDateIN(opportunity.registrationDeadline)}</span>
            </p>
          </div>

          <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-2xl">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-0.5">
              {isHackathon ? 'Team Format' : 'Internship Duration'}
            </span>
            <p className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              {isHackathon ? (
                <>
                  <Users className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{opportunity.teamSize || '1-4 Members'}</span>
                </>
              ) : (
                <>
                  <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{opportunity.duration || 'Flexible Timeline'}</span>
                </>
              )}
            </p>
          </div>

          <div className="p-3.5 bg-blue-50/70 border border-blue-100 rounded-2xl">
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 block mb-0.5">
              Application Type
            </span>
            <p className="text-sm font-bold text-blue-950 capitalize flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
              <span>{opportunity.applicationType === 'internal' ? 'CampusLaunch Direct' : 'Organizer Portal'}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Main Content & Sidebar Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2-Column: Detailed Breakdown */}
        <div className="lg:col-span-2 space-y-8">
          {/* Detailed Description */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              <span>Overview & Description</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {opportunity.description}
            </p>
          </div>

          {/* Problem Statement or Scope */}
          {opportunity.problemStatement && (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>{isHackathon ? 'Problem Statement & Challenge Tracks' : 'Key Responsibilities'}</span>
              </h3>
              <div className="p-4 bg-amber-50/50 rounded-2xl border border-amber-100 text-xs sm:text-sm text-amber-950 leading-relaxed whitespace-pre-line">
                {opportunity.problemStatement}
              </div>
            </div>
          )}

          {/* Mentorship & learning outcomes */}
          {(opportunity.mentorshipDetails || opportunity.learningOutcomes) && (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5">
              {opportunity.mentorshipDetails && (
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Users className="w-4 h-4 text-purple-600" /> Mentorship
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">{opportunity.mentorshipDetails}</p>
                </div>
              )}
              {opportunity.learningOutcomes && (
                <div className={opportunity.mentorshipDetails ? 'pt-4 border-t border-slate-100' : ''}>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> What you will learn
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">{opportunity.learningOutcomes}</p>
                </div>
              )}
            </div>
          )}

          {/* Schedule & Milestones */}
          {opportunity.schedule && (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600" />
                <span>Rounds & Schedule</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {opportunity.schedule}
              </p>
            </div>
          )}

          {/* Verification & Source Provenance Panel (P1 item) */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-3">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Verification & Source Provenance</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 text-[10px] block font-medium">Verification Status</span>
                <span className="font-semibold text-slate-800">
                  {isGenuinelyVerified
                    ? `Verified on ${formatDateIN(opportunity.lastVerifiedAt)}`
                    : 'Awaiting Document Audit'}
                </span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 text-[10px] block font-medium">Official Source Announcement</span>
                {safeExternalHref(opportunity.sourceUrl) ? (
                  <a
                    href={safeExternalHref(opportunity.sourceUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline flex items-center gap-1 font-semibold truncate mt-0.5"
                  >
                    <span>{safeHostname(opportunity.sourceUrl, 'Official link')}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <span className="text-slate-500 font-medium">Internal Partner Submission</span>
                )}
              </div>
            </div>
            {opportunity.verificationNotes && (
              <p className="text-[11px] text-slate-500 italic mt-1">
                Moderator Audit: {opportunity.verificationNotes}
              </p>
            )}
          </div>

          {/* Eligibility & Rules */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6">
            <div>
              <h3 className="text-base font-bold text-slate-900 mb-2">Eligibility Criteria</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {opportunity.eligibility || 'Open to all undergraduate and postgraduate engineering students.'}
              </p>
            </div>

            {opportunity.rules && (
              <div className="pt-4 border-t border-slate-100">
                <h3 className="text-base font-bold text-slate-900 mb-2">Rules & Guidelines</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {opportunity.rules}
                </p>
              </div>
            )}
          </div>

          {/* Skills Required */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-3">
            <h3 className="text-base font-bold text-slate-900">Recommended Skills & Tools</h3>
            <div className="flex flex-wrap gap-2">
              {opportunity.skills.map((skill) => (
                <span
                  key={skill}
                  className="text-xs font-semibold bg-slate-100 text-slate-700 px-3 py-1.5 rounded-xl border border-slate-200/60"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sticky Sidebar */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4 sticky top-28">
            {/* Status Banner */}
            <div
              className={`p-3 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
                expired
                  ? 'bg-rose-50 text-rose-700 border border-rose-200'
                  : remaining?.urgent
                  ? 'bg-amber-50 text-amber-700 border border-amber-200 animate-pulse'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}
            >
              <Clock className="w-4 h-4 shrink-0" />
              <span>{remaining ? remaining.text : 'Registration Active'}</span>
            </div>

            {/* Application State check */}
            {existingApplication ? (
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-blue-900">
                  <CheckCircle2 className="w-4 h-4 text-blue-600" />
                  <span>You Have Applied!</span>
                </div>
                <p className="text-xs text-blue-700">
                  Current Status:{' '}
                  <strong className="underline">{existingApplication.status}</strong>
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard/applications')}
                  className="w-full mt-2 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors"
                >
                  Track in Student Dashboard
                </button>
              </div>
            ) : expired ? (
              <button
                type="button"
                disabled
                className="w-full py-3.5 rounded-2xl bg-slate-200 text-slate-500 font-bold text-sm cursor-not-allowed"
              >
                Registration Closed
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onInitiateApply(opportunity)}
                className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2 group"
              >
                <span>
                  {opportunity.applicationType === 'external'
                    ? 'Apply on Official Portal'
                    : 'Submit Student Application'}
                </span>
                {opportunity.applicationType === 'external' ? (
                  <ExternalLink className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                )}
              </button>
            )}

            {/* Trust and Verification Check */}
            <div className="pt-2 border-t border-slate-100 space-y-2 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>
                  {isGenuinelyVerified
                    ? 'Verified by CampusLaunch Audit Team'
                    : 'Standard Listing'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0" />
                <span>Zero Application Fees Required</span>
              </div>
            </div>

            {/* Report Button */}
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => onOpenReportModal(opportunity)}
                className="text-[11px] text-slate-400 hover:text-rose-600 transition-colors inline-flex items-center gap-1"
              >
                <Flag className="w-3 h-3" /> Report misleading info or broken link
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
