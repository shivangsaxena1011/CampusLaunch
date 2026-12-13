import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Code2,
  FileText,
  Link2,
  Send,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { INTERNSHIP_DOMAINS } from '../../config/branding';
import { Application, Opportunity, UserAccount, UserProfile } from '../../types';
import { uploadResumeFile } from '../../lib/repository';
import { isValidEmail, isValidPhone, isValidUrl } from '../../utils/storage';

export interface StructuredApplicationPayload {
  coverLetter: string;
  resumeReference: string;
  portfolioUrl: string;
  applicantConsent: boolean;
  answers: Record<string, string>;
}

interface InternshipApplicationFormProps {
  opportunity?: Opportunity;
  currentUser: UserAccount | null;
  currentProfile: UserProfile | null;
  existingApplications?: Application[];
  onSubmit: (data: StructuredApplicationPayload) => Promise<void> | void;
  onCancel?: () => void;
  onRequireAuth?: () => void;
  submitLabel?: string;
}

export const InternshipApplicationForm: React.FC<InternshipApplicationFormProps> = ({
  opportunity,
  currentUser,
  currentProfile,
  existingApplications = [],
  onSubmit,
  onCancel,
  onRequireAuth,
  submitLabel = 'Submit Internship Application',
}) => {
  const [fullName, setFullName] = useState(currentProfile?.fullName || currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState('');
  const [college, setCollege] = useState(currentProfile?.college || '');
  const [course, setCourse] = useState(currentProfile?.degree || '');
  const [yearSemester, setYearSemester] = useState('');
  const [preferredDomain, setPreferredDomain] = useState(
    opportunity?.category || INTERNSHIP_DOMAINS[0]
  );
  const [skillsText, setSkillsText] = useState((currentProfile?.skills || []).join(', '));
  const [githubUrl, setGithubUrl] = useState(currentProfile?.githubUrl || '');
  const [linkedinUrl, setLinkedinUrl] = useState(currentProfile?.linkedinUrl || '');
  const [resumeRef, setResumeRef] = useState(currentProfile?.resumeReference || '');
  const [motivation, setMotivation] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);

  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const alreadyApplied = Boolean(
    opportunity &&
      currentUser &&
      existingApplications.some((a) => a.opportunityId === opportunity.id)
  );

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    if (!currentUser) {
      setError('Please sign in first so your resume can be stored privately in your account folder.');
      return;
    }

    setUploadingFile(true);
    try {
      const ref = await uploadResumeFile(currentUser.id, file);
      setResumeRef(ref);
      setUploadedFileName(file.name);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload resume file.');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!currentUser && onRequireAuth) {
      onRequireAuth();
      return;
    }

    if (alreadyApplied) {
      setError('You have already submitted an application for this internship.');
      return;
    }

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!isValidPhone(phone)) {
      setError('Please enter a valid 10-15 digit phone number.');
      return;
    }
    if (college.trim().length < 2) {
      setError('Please enter your college or institute name.');
      return;
    }
    if (course.trim().length < 2) {
      setError('Please enter your current course or degree (e.g. B.Tech CSE, BCA, MCA).');
      return;
    }
    if (yearSemester.trim().length < 1) {
      setError('Please enter your current year or semester.');
      return;
    }
    if (skillsText.trim().length < 2) {
      setError('Please list your core technical skills.');
      return;
    }
    if (githubUrl.trim() && !isValidUrl(githubUrl)) {
      setError('GitHub URL must start with http:// or https://.');
      return;
    }
    if (linkedinUrl.trim() && !isValidUrl(linkedinUrl)) {
      setError('LinkedIn URL must start with http:// or https://.');
      return;
    }
    if (!resumeRef.trim()) {
      setError('Please upload your resume (PDF/DOC/DOCX) or paste a secure resume link.');
      return;
    }
    if (
      !resumeRef.startsWith('storage://resumes/') &&
      !isValidUrl(resumeRef)
    ) {
      setError('Resume link must be an uploaded file or a valid https:// URL.');
      return;
    }
    if (motivation.trim().length < 30) {
      setError('Please write a short motivation statement (at least 30 characters).');
      return;
    }
    if (!consentChecked) {
      setError('Please confirm consent to share your application details for review.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        coverLetter: motivation.trim(),
        resumeReference: resumeRef.trim(),
        portfolioUrl: githubUrl.trim() || linkedinUrl.trim(),
        applicantConsent: true,
        answers: {
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          college: college.trim(),
          course: course.trim(),
          yearSemester: yearSemester.trim(),
          preferredDomain,
          skills: skillsText.trim(),
          githubUrl: githubUrl.trim(),
          linkedinUrl: linkedinUrl.trim(),
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit application right now.');
    } finally {
      setSubmitting(false);
    }
  };

  if (alreadyApplied) {
    return (
      <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 text-center space-y-2">
        <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
        <h3 className="text-base font-bold text-emerald-900">Duplicate Application Prevented</h3>
        <p className="text-sm text-emerald-800">
          You have already applied for <strong>{opportunity?.title}</strong>. Track updates inside your Student Dashboard.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Personal & Academic Info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name *</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address *</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@college.edu"
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Phone Number *</label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98XXXXXXXX"
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">College / Institute *</label>
          <input
            type="text"
            required
            value={college}
            onChange={(e) => setCollege(e.target.value)}
            placeholder="Your college or university name"
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Current Course *</label>
          <input
            type="text"
            required
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            placeholder="e.g. B.Tech Computer Science, BCA, B.Sc IT"
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Current Year / Semester *</label>
          <input
            type="text"
            required
            value={yearSemester}
            onChange={(e) => setYearSemester(e.target.value)}
            placeholder="e.g. 3rd Year / 6th Semester"
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Domain & Technical Skills */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Preferred Internship Domain *</label>
          <select
            value={preferredDomain}
            onChange={(e) => setPreferredDomain(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            placeholder="React, TypeScript, Python, SQL, Git..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Optional Profiles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
            <Code2 className="w-3.5 h-3.5 text-slate-500" />
            GitHub Profile (Optional)
          </label>
          <input
            type="url"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            placeholder="https://github.com/username"
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
            <Link2 className="w-3.5 h-3.5 text-blue-600" />
            LinkedIn Profile (Optional)
          </label>
          <input
            type="url"
            value={linkedinUrl}
            onChange={(e) => setLinkedinUrl(e.target.value)}
            placeholder="https://linkedin.com/in/username"
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Resume Upload + Link */}
      <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-blue-600" />
              Resume Upload (PDF, DOC, DOCX up to 5 MB) *
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Stored privately in encrypted access-controlled storage or via your resume link.
            </p>
          </div>
          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:border-blue-400 text-xs font-semibold text-slate-700 cursor-pointer transition-colors shrink-0">
            <Upload className="w-3.5 h-3.5 text-blue-600" />
            {uploadingFile ? 'Uploading...' : uploadedFileName ? 'Replace File' : 'Upload Resume'}
            <input
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>

        {uploadedFileName && (
          <p className="text-xs font-medium text-emerald-700 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Uploaded securely: {uploadedFileName}
          </p>
        )}

        <div>
          <label className="block text-[11px] font-medium text-slate-600 mb-1">
            Or paste a resume URL (Google Drive / Portfolio PDF)
          </label>
          <input
            type="text"
            required
            value={resumeRef}
            onChange={(e) => setResumeRef(e.target.value)}
            placeholder="https://drive.google.com/file/d/..."
            className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Motivation Statement */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Short Motivation Statement *
          </label>
          <span className="text-[11px] text-slate-400">{motivation.trim().length} / 30+ chars</span>
        </div>
        <textarea
          rows={4}
          required
          value={motivation}
          onChange={(e) => setMotivation(e.target.value)}
          placeholder="Tell us what draws you to this domain, projects or skills you have practiced, and what you hope to learn during the internship..."
          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Explicit Privacy Consent */}
      <label className="flex items-start gap-3 p-3.5 rounded-xl bg-blue-50/70 border border-blue-200/80 cursor-pointer">
        <input
          type="checkbox"
          required
          checked={consentChecked}
          onChange={(e) => setConsentChecked(e.target.checked)}
          className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
        />
        <span className="text-xs text-slate-700 leading-relaxed">
          <strong className="text-slate-900 flex items-center gap-1 mb-0.5">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" /> Applicant Privacy Consent
          </strong>
          I consent to CampusLaunch processing my academic profile and resume strictly for internship review in accordance with the{' '}
          <a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-blue-700 underline font-semibold">
            Privacy Policy
          </a>
          .
        </span>
      </label>

      <div className="flex flex-wrap justify-end gap-3 pt-1">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting || uploadingFile}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60 text-white text-sm font-bold shadow-md shadow-blue-600/20 transition-all"
        >
          <Send className="w-4 h-4" />
          {submitting ? 'Submitting Application...' : submitLabel}
        </button>
      </div>
    </form>
  );
};
