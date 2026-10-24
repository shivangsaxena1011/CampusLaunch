import React from 'react';
import { ShieldCheck, FileText, Lock, Mail, MapPin } from 'lucide-react';
import { SITE_CONFIG } from '../config/branding';

interface PolicyPageProps {
  type: 'privacy' | 'terms';
}

export const PolicyPage: React.FC<PolicyPageProps> = ({ type }) => {
  const isPrivacy = type === 'privacy';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-200/60">
          Legal & Compliance
        </span>
        <h1 className="text-3xl font-black text-slate-900">
          {isPrivacy ? 'Privacy Policy & Data Protection' : 'Terms of Service'}
        </h1>
        <p className="text-xs text-slate-500">
          Last updated: 24 October 2026 • {SITE_CONFIG.legalName} ({SITE_CONFIG.badges.dpdpNotice})
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-xs space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
        {isPrivacy ? (
          <>
            <h2 className="text-base font-bold text-slate-900">1. Information We Collect</h2>
            <p>
              {SITE_CONFIG.name} collects only information necessary to deliver student opportunity discovery and application management. When you register, we store your name, email, college, degree, graduation year, technical skills, and optional resume and portfolio URLs. We never collect Aadhaar numbers, biometric details, or sensitive financial data.
            </p>

            <h2 className="text-base font-bold text-slate-900">2. Student Data & Resume Privacy</h2>
            <p>
              When you submit an internal application, your responses and resume link are shared strictly with the authorized review committee of the specific opportunity you applied to. Resumes and contact info are never sold, rented, or placed into publicly scrapable storage buckets.
            </p>

            <h2 className="text-base font-bold text-slate-900">3. Compliance with India Digital Personal Data Protection (DPDP) Act 2023</h2>
            <p>
              Under the DPDP Act 2023 and applicable privacy frameworks, {SITE_CONFIG.name} operates as a Data Fiduciary regarding student accounts:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs">
              <li><strong>Right to Access:</strong> You may view all data stored in your account through your Student Dashboard.</li>
              <li><strong>Right to Correction:</strong> You may edit your profile information, academic records, and links at any time.</li>
              <li><strong>Right to Erasure (Account Deletion):</strong> You may request complete erasure of your profile and application history using the self-service button in your Profile tab or by emailing our Grievance Officer.</li>
              <li><strong>Right to Withdraw Consent:</strong> You may withdraw your active submissions or consent to share data at any time before final selection.</li>
            </ul>

            <h2 className="text-base font-bold text-slate-900">4. Data Retention Schedule</h2>
            <p>
              Student application records are retained for a maximum of 180 days following the closing of an opportunity, after which application answers are archived and anonymized unless actively needed for hiring decisions.
            </p>

            <h2 className="text-base font-bold text-slate-900">5. Grievance Officer</h2>
            <p>
              In accordance with Rule 3(2) of the Information Technology Rules and the DPDP Act 2023, the details of our Grievance Officer are:
            </p>
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-1">
              <p><strong>Designation:</strong> Data Protection & Grievance Officer</p>
              <p><strong>Entity:</strong> {SITE_CONFIG.legalName}</p>
              <p><strong>Address:</strong> {SITE_CONFIG.contact.address}</p>
              <p>
                <strong>Email:</strong>{' '}
                <a href={`mailto:${SITE_CONFIG.contact.grievanceEmail}`} className="text-blue-600 underline">
                  {SITE_CONFIG.contact.grievanceEmail}
                </a>
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                Grievances are acknowledged within 24 hours and addressed within 15 business days.
              </p>
            </div>
          </>
        ) : (
          <>
            <h2 className="text-base font-bold text-slate-900">1. Acceptance of Terms</h2>
            <p>
              By accessing or using {SITE_CONFIG.name}, you agree to be bound by these Terms of Service. If you do not agree, please do not use the platform.
            </p>

            <h2 className="text-base font-bold text-slate-900">2. Platform Role & Zero Fees</h2>
            <p>
              {SITE_CONFIG.name} is a discovery and application platform for verified student opportunities across India. We never charge students any fee to browse, register, or apply for hackathons or internships. Organizers demanding unauthorized fees or certification payments are immediately suspended and reported.
            </p>

            <h2 className="text-base font-bold text-slate-900">3. Organizer Commitments</h2>
            <p>
              Organizations and hackathon organizers publishing opportunities on {SITE_CONFIG.name} warrant that all information provided—including prize amounts, stipend terms, event dates, and eligibility criteria—is truthful, verified, and free from misleading claims.
            </p>

            <h2 className="text-base font-bold text-slate-900">4. Limitation of Liability</h2>
            <p>
              While {SITE_CONFIG.name} conducts due diligence on listings, we are not responsible for direct outcomes, decisions, or external event cancellations made by third-party organizers.
            </p>
          </>
        )}
      </div>
    </div>
  );
};
