import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  GraduationCap,
  ShieldCheck,
} from 'lucide-react';
import { Application, Opportunity, UserAccount, UserProfile } from '../types';
import {
  InternshipApplicationForm,
  StructuredApplicationPayload,
} from '../components/applications/InternshipApplicationForm';
import { INTERNSHIP_DOMAINS } from '../config/branding';
import { isValidEmail, isValidPhone, isValidUrl } from '../utils/storage';

interface ApplyPageProps {
  opportunity?: Opportunity;
  opportunities: Opportunity[];
  currentUser: UserAccount | null;
  currentProfile: UserProfile | null;
  userApplications: Application[];
  navigate: (path: string) => void;
  onSubmitApplication: (opportunityId: string, data: StructuredApplicationPayload) => Promise<void>;
  onSubmitGeneralApplication: (data: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) => Promise<void>;
  onInitiateExternalApply: (opp: Opportunity) => void;
}

export const ApplyPage: React.FC<ApplyPageProps> = ({
  opportunity,
  opportunities,
  currentUser,
  currentProfile,
  userApplications,
  navigate,
  onSubmitApplication,
  onSubmitGeneralApplication,
  onInitiateExternalApply,
}) => {
  const internalOpportunities = opportunities.filter(
    (o) =>
      o.publicationStatus === 'published' &&
      o.approvalStatus === 'approved' &&
      o.applicationType === 'internal'
  );

  const [selectedOppId, setSelectedOppId] = useState<string>(
    opportunity?.id || internalOpportunities[0]?.id || ''
  );
  const [submittedTitle, setSubmittedTitle] = useState<string | null>(null);

  // Guest general interest fallback state if user is not signed in & submits general interest
  const [guestState, setGuestState] = useState({
    fullName: '',
    email: '',
    phone: '',
    college: '',
    course: '',
    yearSemester: '',
    preferredDomain: INTERNSHIP_DOMAINS[0] as string,
    skills: '',
    githubUrl: '',
    linkedinUrl: '',
    resumeUrl: '',
    motivation: '',
    consent: false,
  });
  const [guestError, setGuestError] = useState('');
  const [guestSubmitting, setGuestSubmitting] = useState(false);

  const activeOpp =
    opportunity || internalOpportunities.find((o) => o.id === selectedOppId);

  const handleStructuredSubmit = async (data: StructuredApplicationPayload) => {
    if (!activeOpp) return;
    await onSubmitApplication(activeOpp.id, data);
    setSubmittedTitle(activeOpp.title);
  };

  const handleGuestInterestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuestError('');
    if (guestState.fullName.trim().length < 2) {
      setGuestError('Please enter your full name.');
      return;
    }
    if (!isValidEmail(guestState.email)) {
      setGuestError('Please enter a valid email address.');
      return;
    }
    if (!isValidPhone(guestState.phone)) {
      setGuestError('Please enter a valid 10-15 digit phone number.');
      return;
    }
    if (guestState.college.trim().length < 2 || guestState.course.trim().length < 2) {
      setGuestError('Please enter your college and current course.');
      return;
    }
    if (guestState.githubUrl && !isValidUrl(guestState.githubUrl)) {
      setGuestError('GitHub URL must be a valid https:// link.');
      return;
    }
    if (guestState.linkedinUrl && !isValidUrl(guestState.linkedinUrl)) {
      setGuestError('LinkedIn URL must be a valid https:// link.');
      return;
    }
    if (guestState.resumeUrl && !isValidUrl(guestState.resumeUrl)) {
      setGuestError('Resume URL must be a valid https:// link.');
      return;
    }
    if (guestState.motivation.trim().length < 30) {
      setGuestError('Please enter at least 30 characters describing your motivation.');
      return;
    }
    if (!guestState.consent) {
      setGuestError('Please accept the applicant privacy consent checkbox.');
      return;
    }

    setGuestSubmitting(true);
    try {
      const summary = [
        `Full Name: ${guestState.fullName}`,
        `Email: ${guestState.email}`,
        `Phone: ${guestState.phone}`,
        `College: ${guestState.college}`,
        `Course: ${guestState.course} (${guestState.yearSemester || 'Year/Sem not set'})`,
        `Preferred Domain: ${guestState.preferredDomain}`,
        `Technical Skills: ${guestState.skills}`,
        guestState.githubUrl ? `GitHub: ${guestState.githubUrl}` : '',
        guestState.linkedinUrl ? `LinkedIn: ${guestState.linkedinUrl}` : '',
        guestState.resumeUrl ? `Resume URL: ${guestState.resumeUrl}` : '',
        '',
        `Motivation: ${guestState.motivation}`,
      ]
        .filter(Boolean)
        .join('\n');

      await onSubmitGeneralApplication({
        name: guestState.fullName.trim(),
        email: guestState.email.trim(),
        subject: `Internship Application Interest — ${guestState.preferredDomain}`,
        message: summary,
      });
      setSubmittedTitle(`Internship Application (${guestState.preferredDomain})`);
    } catch (err) {
      setGuestError(err instanceof Error ? err.message : 'Unable to submit right now.');
    } finally {
      setGuestSubmitting(false);
    }
  };

  if (submittedTitle) {
    return (
      <div className="bg-slate-50 min-h-screen py-16 px-4">
        <div className="max-w-xl mx-auto rounded-3xl bg-white border border-slate-200 p-8 sm:p-10 text-center space-y-5 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Application Submitted Successfully</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Your application for <strong>{submittedTitle}</strong> has been saved to our backend database.{' '}
            {currentUser
              ? 'You can track review status updates directly in your Student Dashboard.'
              : 'Create or sign in to a student account to manage future applications and resume uploads in one place.'}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            {currentUser ? (
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
              >
                Go to Student Dashboard
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/internships')}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
              >
                Explore More Internships
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen py-10 sm:py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-slate-500" aria-label="Breadcrumb">
          <button type="button" onClick={() => navigate('/')} className="hover:text-blue-600">
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <button type="button" onClick={() => navigate('/internships')} className="hover:text-blue-600">
            Internships
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-slate-900 font-medium">Apply</span>
        </nav>

        {/* Page Title Card */}
        <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
            <GraduationCap className="w-3.5 h-3.5" />
            Internship Application
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {activeOpp ? `Apply for ${activeOpp.title}` : 'Apply for an Internship'}
          </h1>
          <p className="text-sm text-slate-600">
            Complete your academic details, preferred domain, skills, resume upload, and motivation statement. Every submission is persisted directly to our backend for review.
          </p>

          {/* Selector if coming via /apply without pre-selected listing */}
          {!opportunity && internalOpportunities.length > 0 && (
            <div className="pt-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Select Target Internship Listing
              </label>
              <select
                value={selectedOppId}
                onChange={(e) => setSelectedOppId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {internalOpportunities.map((opp) => (
                  <option key={opp.id} value={opp.id}>
                    {opp.title} — {opp.organizationName} ({opp.category})
                  </option>
                ))}
              </select>
            </div>
          )}

          {activeOpp && (
            <div className="rounded-2xl bg-blue-50/70 border border-blue-200/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white border border-blue-200 text-blue-600 flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{activeOpp.title}</p>
                  <p className="text-xs text-slate-600">
                    {activeOpp.organizationName} · {activeOpp.category}
                  </p>
                </div>
              </div>

              {activeOpp.applicationType === 'external' ? (
                <button
                  type="button"
                  onClick={() => onInitiateExternalApply(activeOpp)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold"
                >
                  Open External Application <ExternalLink className="w-3.5 h-3.5" />
                </button>
              ) : null}
            </div>
          )}
        </div>

        {/* Application Body */}
        <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
          {activeOpp && activeOpp.applicationType === 'internal' ? (
            currentUser ? (
              <InternshipApplicationForm
                opportunity={activeOpp}
                currentUser={currentUser}
                currentProfile={currentProfile}
                existingApplications={userApplications}
                onSubmit={handleStructuredSubmit}
              />
            ) : (
              <div className="text-center py-6 space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">Sign In to Submit &amp; Track Your Application</h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Signing in lets you upload your PDF/DOCX resume securely, prevents duplicate applications, and keeps status tracking active in your Student Dashboard.
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigate(`/login?next=${encodeURIComponent(`/internships/${activeOpp.slug}/apply`)}`)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
                  >
                    Sign In / Create Account <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/internships/${activeOpp.slug}`)}
                    className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold"
                  >
                    Back to Listing
                  </button>
                </div>
              </div>
            )
          ) : (
            /* General Student Internship Application Pool when no internal listing is chosen */
            <form onSubmit={handleGuestInterestSubmit} className="space-y-5">
              <div className="rounded-2xl bg-blue-50 border border-blue-100 p-4 text-xs sm:text-sm text-blue-900">
                No direct internal vacancy is selected. Submit your complete internship application profile below so our team can notify and match you when relevant openings go live.
              </div>

              {guestError && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm">
                  {guestError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={guestState.fullName}
                    onChange={(e) => setGuestState({ ...guestState, fullName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email *</label>
                  <input
                    type="email"
                    required
                    value={guestState.email}
                    onChange={(e) => setGuestState({ ...guestState, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={guestState.phone}
                    onChange={(e) => setGuestState({ ...guestState, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">College / Institute *</label>
                  <input
                    type="text"
                    required
                    value={guestState.college}
                    onChange={(e) => setGuestState({ ...guestState, college: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Current Course *</label>
                  <input
                    type="text"
                    required
                    value={guestState.course}
                    onChange={(e) => setGuestState({ ...guestState, course: e.target.value })}
                    placeholder="e.g. B.Tech CSE"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Current Year / Semester *</label>
                  <input
                    type="text"
                    required
                    value={guestState.yearSemester}
                    onChange={(e) => setGuestState({ ...guestState, yearSemester: e.target.value })}
                    placeholder="e.g. 2nd Year / 4th Sem"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Preferred Internship Domain *</label>
                  <select
                    value={guestState.preferredDomain}
                    onChange={(e) => setGuestState({ ...guestState, preferredDomain: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  >
                    {INTERNSHIP_DOMAINS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Technical Skills *</label>
                  <input
                    type="text"
                    required
                    value={guestState.skills}
                    onChange={(e) => setGuestState({ ...guestState, skills: e.target.value })}
                    placeholder="Python, React, SQL..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">GitHub Profile (Optional)</label>
                  <input
                    type="url"
                    value={guestState.githubUrl}
                    onChange={(e) => setGuestState({ ...guestState, githubUrl: e.target.value })}
                    placeholder="https://github.com/..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">LinkedIn Profile (Optional)</label>
                  <input
                    type="url"
                    value={guestState.linkedinUrl}
                    onChange={(e) => setGuestState({ ...guestState, linkedinUrl: e.target.value })}
                    placeholder="https://linkedin.com/in/..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Resume Link (Google Drive / Portfolio PDF)
                </label>
                <input
                  type="url"
                  value={guestState.resumeUrl}
                  onChange={(e) => setGuestState({ ...guestState, resumeUrl: e.target.value })}
                  placeholder="https://drive.google.com/..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Short Motivation Statement *
                </label>
                <textarea
                  rows={4}
                  required
                  value={guestState.motivation}
                  onChange={(e) => setGuestState({ ...guestState, motivation: e.target.value })}
                  placeholder="Share your goals, skills, and the type of internship experience you are seeking..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <label className="flex items-start gap-2.5 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={guestState.consent}
                  onChange={(e) => setGuestState({ ...guestState, consent: e.target.checked })}
                  className="mt-0.5 rounded border-slate-300 text-blue-600"
                />
                <span>
                  I consent to CampusLaunch storing my application details for matching internship opportunities per the Privacy Policy.
                </span>
              </label>

              <button
                type="submit"
                disabled={guestSubmitting}
                className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold"
              >
                {guestSubmitting ? 'Submitting...' : 'Submit Application Profile'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
