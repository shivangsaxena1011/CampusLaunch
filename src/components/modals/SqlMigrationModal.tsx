import React, { useState } from 'react';
import { X, Terminal, Copy, Check, Database, ShieldCheck } from 'lucide-react';
import { SUPABASE_MIGRATION_SQL } from '../../utils/storage';

interface SqlMigrationModalProps {
  onClose: () => void;
}

export const SqlMigrationModal: React.FC<SqlMigrationModalProps> = ({ onClose }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(SUPABASE_MIGRATION_SQL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-slate-900 text-slate-100 rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col border border-slate-800 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/90 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>Supabase / PostgreSQL Migration Script</span>
                <span className="text-[10px] font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  RLS Enforced
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Normalized production schema ready to execute in Supabase SQL Editor
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied SQL!' : 'Copy SQL Script'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="Close SQL migration modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Box */}
        <div className="p-6 overflow-y-auto space-y-4 font-mono text-xs">
          <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl flex items-center gap-3 text-slate-300 font-sans text-xs">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <p className="font-bold text-white">Row-Level Security (RLS) Architecture</p>
              <p className="text-slate-400 text-[11px] mt-0.5">
                Tables: <code className="text-blue-400">user_roles</code>,{' '}
                <code className="text-blue-400">profiles</code>,{' '}
                <code className="text-blue-400">organizations</code>,{' '}
                <code className="text-blue-400">opportunities</code>,{' '}
                <code className="text-blue-400">applications</code>,{' '}
                <code className="text-blue-400">saved_opportunities</code>,{' '}
                <code className="text-blue-400">reported_listings</code>.
              </p>
            </div>
          </div>

          <div className="relative">
            <pre className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-slate-300 overflow-x-auto text-[11px] leading-relaxed max-h-[50vh]">
              {SUPABASE_MIGRATION_SQL}
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900 flex items-center justify-between text-xs text-slate-400 shrink-0">
          <span>Target engine: PostgreSQL 15+ / Supabase Cloud</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
