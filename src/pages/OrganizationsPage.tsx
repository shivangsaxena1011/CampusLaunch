import React, { useState } from 'react';
import {
  Building2,
  GraduationCap,
  Sparkles,
  Send,
  CheckCircle2,
  ShieldCheck,
  Users,
  Award,
  ArrowRight,
} from 'lucide-react';
import { PartnershipInquiry } from '../types';

interface OrganizationsPageProps {
  onSubmitInquiry: (data: Omit<PartnershipInquiry, 'id' | 'createdAt' | 'status'>) => Promise<void>;
  notify: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const OrganizationsPage: React.FC<OrganizationsPageProps> = ({
  onSubmitInquiry,
  notify,
}) => {
  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [inquiryType, setInquiryType] = useState('College Campus Tech Club');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !organization.trim() || !email.trim() || !message.trim()) {
      notify('Please fill in all required fields.', 'error');
      return;
    }

    try {
      await onSubmitInquiry({
        name: name.trim(),
        organization: organization.trim(),
        email: email.trim(),
        inquiryType,
        message: message.trim(),
      });
    } catch {
      return; // App already surfaced the error
    }

    setSubmitted(true);
    notify('Thank you! Your partnership inquiry has been submitted.', 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      {/* Top Hero */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-200/60">
          For Colleges, Clubs & Organizers
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          Publish and Manage Verified Internships & Student Opportunities
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Whether you are a university tech society running an annual symposium or a startup hiring software engineering interns, CampusLaunch gives you direct access to ambitious technical students across India.
        </p>
      </div>

      {/* 3 Value Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <GraduationCap className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">For University Clubs & TPOs</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            List your campus technical opportunities and student programs with official verified badges. Connect ambitious student builders with mentored work.
          </p>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Building2 className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">For Engineering Startups</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Hire pre-screened interns with proven GitHub proof-of-work. Eliminate generic resume spam and review candidates with relevant systems skills.
          </p>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">Free for Students to Apply</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            CampusLaunch does not charge students application fees. Listings carry honest compensation details, and moderators remove anything that demands fees.
          </p>
        </div>
      </div>

      {/* Inquiry Form Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm max-w-2xl mx-auto space-y-6">
        <div className="text-center space-y-1">
          <h2 className="text-xl font-black text-slate-900">Connect With Our Campus Partnerships Team</h2>
          <p className="text-xs text-slate-500">
            Fill out this brief form and the CampusLaunch team will reply to your email.
          </p>
        </div>

        {submitted ? (
          <div className="p-8 text-center bg-emerald-50 rounded-2xl border border-emerald-200 space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <h3 className="text-base font-bold text-emerald-900">Inquiry Received!</h3>
            <p className="text-xs text-emerald-700 max-w-md mx-auto">
              Our partnerships team will reach out to <strong>{email}</strong> with details on hosting your listing on CampusLaunch.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setMessage('');
              }}
              className="text-xs font-bold text-emerald-800 underline mt-2 inline-block"
            >
              Submit Another Inquiry
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Your Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Prof. Ramesh or Priya Patel"
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">College or Company Name *</label>
                <input
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="e.g. IIT Bombay / TechStart Labs"
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Official Email *</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tpo@college.edu or hr@company.com"
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Organization Type *</label>
                <select
                  value={inquiryType}
                  onChange={(e) => setInquiryType(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-600 text-slate-700"
                >
                  <option value="College Campus Tech Club">College Student Tech Club</option>
                  <option value="University Placement Office (TPO)">University Placement Cell (TPO)</option>
                  <option value="Corporate / Tech Startup Recruiter">Corporate / Startup Recruiter</option>
                  <option value="Student Technical Organization">Student Technical Organization</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">How can we collaborate? *</label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your upcoming event, expected dates, openings, or how you would like to list on CampusLaunch..."
                className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                required
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-md shadow-blue-500/20 flex items-center gap-2"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit Partnership Inquiry</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
