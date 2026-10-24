import React, { useState } from 'react';
import { X, Flag, AlertCircle, Send, ShieldCheck } from 'lucide-react';
import { Opportunity, ReportCategory, UserAccount } from '../../types';

interface ReportModalProps {
  opportunity: Opportunity;
  currentUser: UserAccount | null;
  onClose: () => void;
  onSubmitReport: (data: { category: ReportCategory; details: string; email: string }) => void;
}

export const ReportModal: React.FC<ReportModalProps> = ({
  opportunity,
  currentUser,
  onClose,
  onSubmitReport,
}) => {
  const [category, setCategory] = useState<ReportCategory>('scam_fraud');
  const [details, setDetails] = useState('');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!details.trim() || details.trim().length < 15) {
      setError('Please provide specific details regarding this listing (at least 15 characters).');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please provide a valid contact email address.');
      return;
    }

    onSubmitReport({
      category,
      details: details.trim(),
      email: email.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-200">
              <Flag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Report Listing</h3>
              <p className="text-xs text-slate-500 truncate max-w-[240px]">{opportunity.title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            aria-label="Close report modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Category Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Reason for Reporting <span className="text-rose-500">*</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ReportCategory)}
              className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600 bg-white"
            >
              <option value="scam_fraud">Suspected Fraud or Scam (Demanding Money)</option>
              <option value="misleading_stipend">Misleading Stipend / Inaccurate Compensation</option>
              <option value="broken_link">Broken External Link or 404 URL</option>
              <option value="inappropriate_content">Impersonation or Inappropriate Content</option>
              <option value="other">Other Grievance</option>
            </select>
          </div>

          {/* Reporter Email */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Your Email Address <span className="text-rose-500">*</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@college.edu"
              className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Detailed Explanation <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Please describe what is incorrect or suspicious about this listing..."
              className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          {/* Trust Notice */}
          <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-[11px] text-slate-600 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              All reports are reviewed by the CampusLaunch Trust & Safety moderation team within 24 hours.
            </span>
          </div>

          {/* Buttons */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-500/20 transition-all flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit Report</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
