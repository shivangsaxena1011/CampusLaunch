import React from 'react';
import { SITE_CONFIG } from '../config/branding';

interface PolicyPageProps {
  type: 'privacy' | 'terms';
}

/**
 * Plain-language policy summary describing actual CampusLaunch platform practices.
 */
export const PolicyPage: React.FC<PolicyPageProps> = ({ type }) => {
  const isPrivacy = type === 'privacy';

  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="mx-auto max-w-4xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div className="space-y-2">
          <span className="inline-block rounded-full border border-blue-200/70 bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-blue-700">
            {SITE_CONFIG.name} Legal &amp; Trust
          </span>
          <h1 className="text-3xl font-bold text-slate-900">
            {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            {SITE_CONFIG.name} — plain-language explanation of how student profiles, resumes, and project inquiries are handled.
          </p>
        </div>

        <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-8 text-sm leading-relaxed text-slate-700 shadow-sm sm:p-10">
          {isPrivacy ? (
            <>
              <h2 className="text-base font-bold text-slate-900">1. Information we collect</h2>
              <p>
                When you register or submit an application on {SITE_CONFIG.name}, we collect your name, email address,
                phone number, academic details (college, course, current year/semester), technical skills, motivation
                statement, optional GitHub/LinkedIn links, and the resume file or URL you choose to provide.
              </p>

              <h2 className="text-base font-bold text-slate-900">2. Who can view your information</h2>
              <p>Access is enforced in the database using Row-Level Security policies:</p>
              <ul className="list-disc space-y-1 pl-5 text-xs sm:text-sm">
                <li>Students can read and update only their own profile, saved listings, and submitted applications.</li>
                <li>Organizations see only applications submitted directly to their own internship listings.</li>
                <li>Platform administrators moderate listings, project inquiries, and safety reports under audit logs.</li>
              </ul>
              <p>We never sell student personal information or share resumes with unrelated third parties.</p>

              <h2 className="text-base font-bold text-slate-900">3. Resume storage &amp; applicant controls</h2>
              <ul className="list-disc space-y-1 pl-5 text-xs sm:text-sm">
                <li><strong>Private storage:</strong> Uploaded resumes are stored in private, access-controlled storage and shared via short-lived signed URLs only for authorized reviewers.</li>
                <li><strong>Correction &amp; withdrawal:</strong> Update your profile anytime or withdraw pending applications from your Student Dashboard.</li>
                <li><strong>Deletion requests:</strong> Request account and data deletion directly from your Student Dashboard profile settings.</li>
              </ul>

              <h2 className="text-base font-bold text-slate-900">4. Security architecture</h2>
              <p>
                Authentication and database authorization run through Supabase Auth and PostgreSQL Row-Level Security.
                Account privileges are validated server-side and cannot be escalated by client modifications.
              </p>
            </>
          ) : (
            <>
              <h2 className="text-base font-bold text-slate-900">1. Acceptance of Terms</h2>
              <p>
                By accessing or using {SITE_CONFIG.name}, you agree to follow these Terms &amp; Conditions. If you do not agree, please discontinue use of the platform.
              </p>

              <h2 className="text-base font-bold text-slate-900">2. Platform Scope</h2>
              <p>
                {SITE_CONFIG.name} helps students discover technical internships, submit applications, and request structured mentorship for practical project development. Browsing listings and submitting student internship applications on the platform are free of charge.
              </p>

              <h2 className="text-base font-bold text-slate-900">3. Honest Listings &amp; Academic Integrity</h2>
              <p>
                Organizations publishing internships must accurately describe role expectations, eligibility, and any confirmed stipend details. Sample showcase listings are visibly marked and must not be treated as open vacancies. Student project assistance on {SITE_CONFIG.name} focuses strictly on learning, mentoring, architecture guidance, and technical implementation — academic dishonesty or misrepresentation is prohibited.
              </p>

              <h2 className="text-base font-bold text-slate-900">4. Accounts &amp; Moderation</h2>
              <p>
                Users are responsible for accurate account details and respectful conduct. Administrators may suspend or remove listings or accounts that demand unauthorized application fees, distribute misleading claims, or violate security boundaries.
              </p>

              <h2 className="text-base font-bold text-slate-900">5. Limitation of Liability</h2>
              <p>
                {SITE_CONFIG.name} verifies organizations and moderates listings in good faith, but final hiring decisions and external internship portals remain the responsibility of their respective organizations.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
