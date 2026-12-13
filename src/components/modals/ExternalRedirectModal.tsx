import React from 'react';
import { ExternalLink, X, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { Opportunity } from '../../types';
import { safeExternalHref, safeHostname } from '../../utils/storage';

interface ExternalRedirectModalProps {
  opportunity: Opportunity;
  onClose: () => void;
  onConfirm: () => void;
}

export const ExternalRedirectModal: React.FC<ExternalRedirectModalProps> = ({
  opportunity,
  onClose,
  onConfirm,
}) => {
  const safeUrl = safeExternalHref(opportunity.externalApplicationUrl);
  const hostname = safeHostname(opportunity.externalApplicationUrl);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden">
        {/* Header Banner */}
        <div className="bg-slate-900 text-white p-6 relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-5 right-5 p-1 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close external redirect warning"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="w-10 h-10 rounded-xl bg-blue-600/30 border border-blue-500/40 text-blue-400 flex items-center justify-center mb-3">
            <ExternalLink className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-white">External Portal Redirect</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            You are navigating to an organizer's official website.
          </p>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
          <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl">
            <p className="text-xs font-bold text-slate-800">{opportunity.title}</p>
            <p className="text-xs text-slate-500 mt-0.5">{opportunity.organizationName}</p>
            <div className="mt-2 text-[11px] font-mono text-blue-700 bg-blue-50 px-2 py-1 rounded-lg truncate border border-blue-100">
              {opportunity.externalApplicationUrl}
            </div>
          </div>

          {/* Safety Advisory Checklist */}
          <div className="space-y-2 text-xs text-slate-600">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>Organizer identity has been pre-screened on CampusLaunch.</span>
            </div>
            <div className="flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <span className="font-semibold text-slate-700">
                Safety Reminder: Genuine hackathons and employers NEVER demand payment or registration deposits for job offers.
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Stay on CampusLaunch
            </button>
            <button
              type="button"
              disabled={!safeUrl}
              onClick={onConfirm}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white shadow-md shadow-blue-500/20 transition-all flex items-center gap-1.5"
            >
              <span>Continue to {hostname}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
