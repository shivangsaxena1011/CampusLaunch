import React from 'react';
import { SITE_CONFIG } from '../config/branding';

interface PolicyPageProps {
  type: 'privacy' | 'terms';
}

/**
 * Plain-language policy summary. This page describes actual platform
 * practices; it deliberately makes no certification or statutory
 * compliance claim, which would require a formal legal review.
 */
export const PolicyPage: React.FC<PolicyPageProps> = ({ type }) => {
  const isPrivacy = type === 'privacy';

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <span className="inline-block rounded-full border border-blue-200/60 bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-blue-600">
          {SITE_CONFIG.parent} · {SITE_CONFIG.name}
        </span>
        <h1 className="text-3xl font-black text-slate-900">
          {isPrivacy ? 'Privacy — how your data is handled' : 'Terms of Service'}
        </h1>
        <p className="text-xs text-slate-500">
          {SITE_CONFIG.parent} operates {SITE_CONFIG.name}. This summary describes the platform&apos;s actual practices.
        </p>
      </div>

      <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-8 text-sm leading-relaxed text-slate-700 shadow-xs sm:p-10">
        {isPrivacy ? (
          <>
            <h2 className="text-base font-bold text-slate-900">1. Information we collect</h2>
            <p>
              When you register, we store your name and email. Student profiles may include college, degree,
              graduation year, skills, and links you choose to provide (GitHub, LinkedIn, portfolio, résumé).
              Application answers are stored with your application. We do not collect Aadhaar numbers, biometric
              data, or payment-card details — the platform does not process payments.
            </p>

            <h2 className="text-base font-bold text-slate-900">2. Who can see what</h2>
            <p>
              Access is enforced in the database with row-level security. In practice:
            </p>
            <ul className="list-disc space-y-1 pl-5 text-xs sm:text-sm">
              <li>Students can read and edit only their own profile, applications and saved items.</li>
              <li>An organiser can see applications submitted to <em>their</em> opportunities — not other students&apos; data.</li>
              <li>Client accounts can see only their own Youth Forge projects, milestones and invoices.</li>
              <li>Project members can see their team, tasks and submissions for their project.</li>
              <li>Administrators can moderate listings and access operational data; administrative actions are audit-logged.</li>
            </ul>
            <p>
              Your résumé link and contact details are shared with the organiser of an opportunity only when
              you apply to it. We never sell personal data.
            </p>

            <h2 className="text-base font-bold text-slate-900">3. Your controls</h2>
            <ul className="list-disc space-y-1 pl-5 text-xs sm:text-sm">
              <li><strong>Access &amp; correction:</strong> view and edit your profile any time from your dashboard.</li>
              <li><strong>Withdraw:</strong> withdraw an application before a decision is made.</li>
              <li><strong>Erasure:</strong> request deletion of your account and personal data from your dashboard profile tab. Final erasure is completed by an administrator server-side.</li>
            </ul>

            <h2 className="text-base font-bold text-slate-900">4. Retention</h2>
            <p>
              Application records are kept while an opportunity is active and for a reasonable period afterwards
              for audit and dispute purposes, then deleted or anonymised. Business-inquiry details are retained
              while the inquiry/project is active.
            </p>

            <h2 className="text-base font-bold text-slate-900">5. Security approach</h2>
            <p>
              Authentication is handled by Supabase Auth. Roles (student, client, organiser, mentor, admin) are
              stored server-side and checked by database policies — they cannot be assigned by users themselves.
              We do not store passwords, and no sensitive data is kept in browser local storage by this application.
            </p>
          </>
        ) : (
          <>
            <h2 className="text-base font-bold text-slate-900">1. Acceptance</h2>
            <p>
              By using {SITE_CONFIG.name}, operated by {SITE_CONFIG.parent}, you agree to these terms. If you do not
              agree, please do not use the platform.
            </p>

            <h2 className="text-base font-bold text-slate-900">2. What the platform is</h2>
            <p>
              {SITE_CONFIG.name} lists student opportunities (internships and hackathons) and coordinates Youth Forge
              client projects delivered by mentored student teams. Browsing and applying as a student is free.
              We never charge students to apply, and organisers demanding unauthorised fees will have listings removed.
            </p>

            <h2 className="text-base font-bold text-slate-900">3. Honest listings</h2>
            <p>
              Organisers must state compensation accurately. Unpaid opportunities must be labelled unpaid;
              stipends and prize pools must match the organiser&apos;s own announcement. Client project terms
              (scope, price, timeline) are agreed in writing between the client and {SITE_CONFIG.parent} before
              development begins — this website does not process payments or confirm them automatically.
            </p>

            <h2 className="text-base font-bold text-slate-900">4. Accounts &amp; roles</h2>
            <p>
              Accounts are created with an email and password. Mentor and administrator roles are assigned by{' '}
              {SITE_CONFIG.parent} staff only. You are responsible for activity on your account; report suspected
              misuse through the Contact page or the Report option on a listing.
            </p>

            <h2 className="text-base font-bold text-slate-900">5. Liability</h2>
            <p>
              We verify listings and moderate projects, but the platform is not a party to agreements between
              students and third-party organisers, and cannot guarantee outcomes, selection, or events run by others.
            </p>
          </>
        )}
      </div>
    </div>
  );
};
