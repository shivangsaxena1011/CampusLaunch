import React, { useState } from 'react';
import { X, Send, AlertCircle, FileText, Globe, CheckCircle2, Building2, ShieldCheck } from 'lucide-react';
import { Opportunity, UserAccount, UserProfile } from '../../types';

interface InternalApplicationModalProps {
  opportunity: Opportunity;
  currentUser: UserAccount;
  currentProfile: UserProfile | null;
  onClose: () => void;
  onSubmit: (data: {
    coverLetter: string;
    resumeReference: string;
    portfolioUrl: string;
    applicantConsent: boolean;
  }) => void;
}

export const InternalApplicationModal: React.FC<InternalApplicationModalProps> = ({
  opportunity,
  currentUser,
  currentProfile,
  onClose,
  onSubmit,
}) => {
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeRef, setResumeRef] = useState(currentProfile?.resumeReference || '');
  const [portfolio, setPortfolio] = useState(
    currentProfile?.portfolioUrl || currentProfile?.githubUrl || ''
  );
  const [consentChecked, setConsentChecked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!coverLetter.trim() || coverLetter.trim().length < 30) {
      setError('Please provide a meaningful statement or cover letter (at least 30 characters) explaining your fit.');
      return;
    }
    if (!resumeRef.trim()) {
      setError('Please provide a link to your resume (Google Drive, Dropbox, or Cloud PDF).');
      return;
    }
    if (!consentChecked) {
      setError('You must consent to sharing your profile and resume with the organizer before submitting.');
      return;
    }

    setSubmitting(true);
    setError(null);

    setTimeout(() => {
      onSubmit({
        coverLetter: coverLetter.trim(),
        resumeReference: resumeRef.trim(),
        portfolioUrl: portfolio.trim(),
        applicantConsent: true,
      });
      setSubmitting(false);
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-2xl">
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-100 flex items-start justify-between gap-4 sticky top-0 bg-white z-10">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full">
              Application Submission
            </span>
            <h3 className="text-lg font-bold text-slate-900 mt-1">{opportunity.title}</h3>
            <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
              <Building2 className="w-3.5 h-3.5 text-slate-400" />
              <span>{opportunity.organizationName}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            aria-label="Close application modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Student Profile Snapshot */}
          <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center justify-between text-xs">
            <div>
              <p className="font-bold text-slate-800">{currentProfile?.fullName || currentUser.name}</p>
              <p className="text-slate-500 text-[11px]">
                {currentProfile?.college || 'College not set'} • Graduating {currentProfile?.graduationYear || 2026}
              </p>
            </div>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
              Verified Student Profile
            </span>
          </div>

          {/* Statement / Cover Letter */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Why are you interested in this opportunity? <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={4}
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              placeholder="Highlight relevant projects, coursework, GitHub repositories, or technical achievements that make you a great candidate..."
              className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
            />
            <p className="text-[10px] text-slate-400 mt-1">Minimum 30 characters. Be crisp and quantifiable.</p>
          </div>

          {/* Resume Link */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-blue-600" />
              <span>Resume Link (Google Drive / Cloud PDF) <span className="text-rose-500">*</span></span>
            </label>
            <input
              type="url"
              value={resumeRef}
              onChange={(e) => setResumeRef(e.target.value)}
              placeholder="https://drive.google.com/file/d/your-resume-link/view"
              className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
            />
            <p className="text-[10px] text-slate-400 mt-1">
              Ensure Google Drive sharing permission is set to "Anyone with the link can view".
            </p>
          </div>

          {/* Portfolio / GitHub */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-blue-600" />
              <span>Portfolio or GitHub Profile</span>
            </label>
            <input
              type="url"
              value={portfolio}
              onChange={(e) => setPortfolio(e.target.value)}
              placeholder="https://github.com/your-username or portfolio URL"
              className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          {/* MANDATORY CONSENT CHECKBOX (DPDP ACT 2023 & GDPR COMPLIANCE) */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-700 leading-snug">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>
                <strong>Explicit Data & Resume Consent:</strong> I authorize CampusLaunch to transmit my contact details, academic profile, and resume link strictly to the authorized review team of{' '}
                <strong>{opportunity.organizationName}</strong> for evaluating this opportunity. I have reviewed the{' '}
                <a href="/privacy" target="_blank" className="text-blue-600 underline">Privacy Policy</a>.
              </span>
            </label>
          </div>

          {/* Modal Footer Actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 transition-all flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? 'Submitting...' : 'Submit Application'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
