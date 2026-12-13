import React from 'react';
import { X, Terminal, Database, ShieldCheck, ExternalLink } from 'lucide-react';
import { SITE_CONFIG } from '../../config/branding';

interface SqlMigrationModalProps {
  onClose: () => void;
}

const FILES = [
  {
    name: '20261024_production_schema.sql',
    desc: 'Original CampusLaunch schema: user_roles, profiles, organizations, opportunities, applications, saved items, reports, audit logs, deletion requests, inquiries — with RLS.',
  },
  {
    name: '20261213_youth_forge_ecosystem.sql',
    desc: 'Platform ecosystem upgrade: client/mentor roles, project workflows, milestones, tasks, team members, submissions, deliverables, agreements, invoices, notifications, experience records, and sign-up role provisioning.',
  },
  {
    name: '20261214_google_oauth_role_claim.sql',
    desc: 'Google OAuth post-signup role claim RPC and safety checks.',
  },
  {
    name: '20261215_security_hardening.sql',
    desc: 'Least-privilege grants, report/inquiry protections, and storage hardening.',
  },
  {
    name: '20261216_campuslaunch_repositioning.sql',
    desc: 'Optional internship deadlines, student project inquiries table + RLS, and private resumes bucket.',
  },
];

export const SqlMigrationModal: React.FC<SqlMigrationModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs animate-in fade-in duration-150" role="dialog" aria-modal="true" aria-label="Database migrations">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 text-slate-100 shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-slate-800 bg-slate-900/90 p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/20 text-blue-400">
              <Terminal className="h-5 w-5" />
            </div>
            <div>
              <h3 className="flex items-center gap-2 text-base font-bold">
                Supabase migrations
                <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/30">Versioned in repo</span>
              </h3>
              <p className="text-xs text-slate-400">Apply in filename order in the Supabase SQL Editor</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white" aria-label="Close migrations dialog">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto p-6 text-xs">
          <div className="flex items-start gap-3 rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
            <div>
              <p className="font-bold text-white">Row-Level Security architecture</p>
              <p className="mt-1 leading-relaxed text-slate-400">
                Roles live in <code className="text-blue-400">user_roles</code> and are enforced by PostgreSQL policies:
                students see only their own data, clients only their projects, organisers only their applicants,
                and privileged actions are audit-logged. The frontend uses only the public anon key — never a service-role key.
              </p>
            </div>
          </div>

          {FILES.map((f) => (
            <div key={f.name} className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
              <p className="flex items-center gap-2 font-mono text-[12px] font-bold text-slate-100">
                <Database className="h-4 w-4 text-blue-400" />
                supabase/migrations/{f.name}
              </p>
              <p className="mt-2 leading-relaxed text-slate-400">{f.desc}</p>
            </div>
          ))}

          <p className="leading-relaxed text-slate-400">
            Files live in the repository under <code className="text-blue-400">supabase/migrations/</code> — there is
            intentionally no copy-paste SQL in the app, which could drift from the versioned schema.
          </p>
        </div>

        <div className="flex shrink-0 items-center justify-between border-t border-slate-800 p-4 text-xs text-slate-400">
          <span>Target: PostgreSQL 15+ / Supabase</span>
          <div className="flex gap-2">
            <a
              href={`${SITE_CONFIG.repoUrl}/tree/main/supabase/migrations`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-1.5 font-bold text-white hover:bg-blue-500"
            >
              View in GitHub <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button type="button" onClick={onClose} className="rounded-xl bg-slate-800 px-4 py-1.5 font-semibold text-white hover:bg-slate-700">
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
