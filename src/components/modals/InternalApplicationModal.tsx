import React from 'react';
import { X, Building2 } from 'lucide-react';
import { Application, Opportunity, UserAccount, UserProfile } from '../../types';
import {
  InternshipApplicationForm,
  StructuredApplicationPayload,
} from '../applications/InternshipApplicationForm';

interface InternalApplicationModalProps {
  opportunity: Opportunity;
  currentUser: UserAccount;
  currentProfile: UserProfile | null;
  existingApplications?: Application[];
  onClose: () => void;
  onSubmit: (data: StructuredApplicationPayload) => Promise<void> | void;
}

export const InternalApplicationModal: React.FC<InternalApplicationModalProps> = ({
  opportunity,
  currentUser,
  currentProfile,
  existingApplications = [],
  onClose,
  onSubmit,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-modal-title"
    >
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in duration-200">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 id="apply-modal-title" className="text-base font-bold text-slate-900 truncate">
                {opportunity.title}
              </h2>
              <p className="text-xs text-slate-500 truncate">
                {opportunity.organizationName} · {opportunity.category}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close application modal"
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-h-[82vh] overflow-y-auto">
          <InternshipApplicationForm
            opportunity={opportunity}
            currentUser={currentUser}
            currentProfile={currentProfile}
            existingApplications={existingApplications}
            onSubmit={onSubmit}
            onCancel={onClose}
          />
        </div>
      </div>
    </div>
  );
};
