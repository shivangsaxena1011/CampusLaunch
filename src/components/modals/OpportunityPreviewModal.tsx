import React from 'react';
import { X, Eye, Sparkles, Building2, MapPin, Calendar, IndianRupee, Users, CheckCircle2 } from 'lucide-react';
import { Opportunity } from '../../types';
import { formatDateIN } from '../../utils/storage';

interface OpportunityPreviewModalProps {
  opportunity: Opportunity;
  onClose: () => void;
}

export const OpportunityPreviewModal: React.FC<OpportunityPreviewModalProps> = ({
  opportunity,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-2xl">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Eye className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Student View Preview</h3>
              <p className="text-[11px] text-slate-500">This is how students will see your opportunity</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            aria-label="Close preview modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Header Card */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-6 rounded-2xl relative overflow-hidden">
            <div className="relative z-10 space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-500 text-white px-2 py-0.5 rounded-full">
                  {opportunity.type}
                </span>
                <span className="text-xs text-slate-300 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5" />
                  {opportunity.organizationName}
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 inline" />
                </span>
              </div>
              <h2 className="text-xl font-extrabold text-white">{opportunity.title || 'Untitled Opportunity'}</h2>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-blue-400" />
                  {opportunity.mode} • {opportunity.location}
                </span>
                <span className="flex items-center gap-1">
                  <IndianRupee className="w-3.5 h-3.5 text-emerald-400" />
                  {opportunity.compensationDetails || 'Not specified'}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-amber-400" />
                  Deadline: {formatDateIN(opportunity.registrationDeadline)}
                </span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">Description</h4>
            <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
              {opportunity.description || 'No description provided.'}
            </p>
          </div>

          {/* Problem Statement or Responsibilities */}
          {opportunity.problemStatement && (
            <div className="p-4 bg-blue-50/60 rounded-xl border border-blue-100">
              <h4 className="text-xs font-bold text-blue-900 mb-1 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                <span>Problem Statement / Focus Track</span>
              </h4>
              <p className="text-xs text-blue-800 leading-relaxed">{opportunity.problemStatement}</p>
            </div>
          )}

          {/* Key Details Grid */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-slate-400 text-[10px] block font-medium">Eligibility</span>
              <span className="font-semibold text-slate-800">{opportunity.eligibility || 'Open to all students'}</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-slate-400 text-[10px] block font-medium">Team Size / Openings</span>
              <span className="font-semibold text-slate-800">
                {opportunity.teamSize || `${opportunity.openingsCount || 1} Openings`}
              </span>
            </div>
          </div>

          {/* Skills Required */}
          {opportunity.skills.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">Skills Required</h4>
              <div className="flex flex-wrap gap-1.5">
                {opportunity.skills.map((skill) => (
                  <span
                    key={skill}
                    className="text-[11px] font-semibold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800"
            >
              Close Preview
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
