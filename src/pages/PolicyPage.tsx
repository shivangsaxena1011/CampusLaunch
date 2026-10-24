import React from 'react';
import { ShieldCheck, FileText, Lock, Mail, MapPin } from 'lucide-react';

interface PolicyPageProps {
  type: 'privacy' | 'terms';
}

export const PolicyPage: React.FC<PolicyPageProps> = ({ type }) => {
  const isPrivacy = type === 'privacy';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
          Legal & Compliance
        </span>
        <h1 className="text-3xl font-black text-slate-900">
          {isPrivacy ? 'Privacy Policy & Data Protection' : 'Terms of Service'}
        </h1>
        <p className="text-xs text-slate-400">
          Last updated: 24 October 2026 • CampusLaunch Technologies Pvt. Ltd. (Compliant with India DPDP Act 2023)
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-sm space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
        {isPrivacy ? (
          <>
            <h2 className="text-base font-bold text-slate-900">1. Information We Collect</h2>
            <p>
              CampusLaunch collects only information necessary to deliver student opportunity discovery and application management. When you register, we store your name, email, college, degree, graduation year, technical skills, and optional resume and portfolio URLs. We never collect Aadhaar numbers, biometric details, or sensitive financial data.
            </p>

            <h2 className="text-base font-bold text-slate-900">2. Student Data & Resume Privacy</h2>
            <p>
              When you submit an internal application, your responses and resume link are shared strictly with the authorized review committee of the specific opportunity you applied to. Resumes and contact info are never sold, rented, or placed into publicly scrapable storage buckets.
            </p>

            <h2 className="text-base font-bold text-slate-900">3. Compliance with India Digital Personal Data Protection (DPDP) Act 2023</h2>
            <p>
              Under the DPDP Act 2023 and applicable privacy frameworks, CampusLaunch operates as a Data Fiduciary regarding student accounts:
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
              <p><strong>Name:</strong> Vikramaditya Sen, Grievance Officer</p>
              <p><strong>Address:</strong> CampusLaunch Technologies Pvt. Ltd., Arera Colony, Bhopal, MP 462016, India</p>
              <p><strong>Email:</strong> <a href="mailto:grievance@campuslaunch.in" className="text-blue-600 underline">grievance@campuslaunch.in</a></p>
            </div>
          </>
        ) : (
          <>
            <h2 className="text-base font-bold text-slate-900">1. Acceptance of Terms</h2>
            <p>
              By accessing CampusLaunch, you agree to comply with our authentic opportunity standards. Students and campus organizers must provide accurate and truthful information.
            </p>

            <h2 className="text-base font-bold text-slate-900">2. Mandatory Zero-Fee Policy for Organizers</h2>
            <p>
              Organizers are strictly prohibited from demanding any registration fee, training charge, or security deposit from students in exchange for internships or employment offers. Any listing violating this rule is permanently banned.
            </p>

            <h2 className="text-base font-bold text-slate-900">3. Moderation & Listing Verification</h2>
            <p>
              All public listings undergo pre-screening by our Trust & Safety team. CampusLaunch reserves the right to suspend or remove any opportunity containing misleading compensation claims, broken links, or unauthorized brand impersonation.
            </p>

            <h2 className="text-base font-bold text-slate-900">4. Limitation of Liability</h2>
            <p>
              CampusLaunch facilitates discovery and connection. Hackathon judging outcomes, stipend disbursements, and final hiring offers are determined solely by the participating organizations.
            </p>

            <h2 className="text-base font-bold text-slate-900">5. Governing Law & Jurisdiction</h2>
            <p>
              These terms are governed by the laws of India. Any disputes arising out of or related to these terms shall be subject to the exclusive jurisdiction of the courts located in Bhopal, Madhya Pradesh, India.
            </p>
          </>
        )}
      </div>
    </div>
  );
};
