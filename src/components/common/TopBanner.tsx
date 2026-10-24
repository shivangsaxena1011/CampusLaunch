import React from 'react';
import { Database, Terminal, Shield, RefreshCw, UserCheck, Briefcase, GraduationCap, AlertTriangle } from 'lucide-react';
import { UserRole } from '../../types';
import { isSupabaseConfigured, isProductionEnvironment } from '../../lib/supabase';

interface TopBannerProps {
  currentRole: UserRole | null;
  currentUserName: string;
  onSwitchRole: (role: UserRole | 'guest') => void;
  onResetDatabase: () => void;
  onOpenSqlModal: () => void;
}

export const TopBanner: React.FC<TopBannerProps> = ({
  currentRole,
  currentUserName,
  onSwitchRole,
  onResetDatabase,
  onOpenSqlModal,
}) => {
  // In production, we completely hide the dev persona switcher to guarantee zero privilege escalation
  if (isProductionEnvironment) {
    return (
      <aside
        aria-label="Production security and database status"
        className="bg-slate-950 text-slate-300 text-xs border-b border-slate-800 px-4 py-1.5 sticky top-0 z-50"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-semibold text-white">CampusLaunch Production Core</span>
            <span className="text-slate-500">•</span>
            <span className="text-slate-400">
              {isSupabaseConfigured ? 'PostgreSQL RLS Protected' : 'Managed Database Active'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-slate-400">
              Logged in as: <strong className="text-white capitalize">{currentRole || 'Visitor'}</strong>
            </span>
          </div>
        </div>
      </aside>
    );
  }

  // Development / Sandbox Environment Mode
  return (
    <aside
      aria-label="Development testing controls and database inspector"
      className="bg-slate-950 text-slate-300 text-xs border-b border-slate-800 px-4 py-2 sticky top-0 z-50"
    >
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Engine & Environment Status */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 font-medium">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <Database className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-slate-400 hidden sm:inline">Engine:</span>
            <strong className="text-white font-semibold">
              {isSupabaseConfigured ? 'Supabase PostgreSQL Cloud' : 'Dev Sandbox (Sample Records)'}
            </strong>
          </div>

          <div className="h-3.5 w-px bg-slate-800 hidden sm:block mx-1" />

          {/* Active Persona indicator */}
          <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-md px-2 py-0.5">
            <span className="text-slate-400">Viewing as:</span>
            <span
              className={`font-semibold capitalize ${
                currentRole === 'admin'
                  ? 'text-purple-400'
                  : currentRole === 'organizer'
                  ? 'text-blue-400'
                  : currentRole === 'student'
                  ? 'text-emerald-400'
                  : 'text-amber-400'
              }`}
            >
              {currentRole ? `${currentRole} (${currentUserName.split(' ')[0]})` : 'Guest / Visitor'}
            </span>
          </div>

          {!isSupabaseConfigured && (
            <span className="text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" />
              <span>Sandbox Mode</span>
            </span>
          )}
        </div>

        {/* Right: Quick Role Switcher (Dev Sandbox Only) */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-slate-500 hidden xl:inline text-[11px]">
            Test Persona (Dev Only):
          </span>

          <button
            type="button"
            onClick={() => onSwitchRole('student')}
            className={`px-2 py-0.5 rounded text-xs font-medium transition-colors flex items-center gap-1 ${
              currentRole === 'student'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            title="Switch to Student account (Aarav Sharma)"
          >
            <GraduationCap className="w-3 h-3" /> Student
          </button>

          <button
            type="button"
            onClick={() => onSwitchRole('organizer')}
            className={`px-2 py-0.5 rounded text-xs font-medium transition-colors flex items-center gap-1 ${
              currentRole === 'organizer'
                ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            title="Switch to Organizer account (Priya Patel)"
          >
            <Briefcase className="w-3 h-3" /> Organizer
          </button>

          <button
            type="button"
            onClick={() => onSwitchRole('admin')}
            className={`px-2 py-0.5 rounded text-xs font-medium transition-colors flex items-center gap-1 ${
              currentRole === 'admin'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            title="Switch to Admin account (Vikramaditya Sen)"
          >
            <Shield className="w-3 h-3" /> Admin
          </button>

          <button
            type="button"
            onClick={() => onSwitchRole('guest')}
            className={`px-2 py-0.5 rounded text-xs font-medium transition-colors flex items-center gap-1 ${
              currentRole === null
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            title="Test as unauthenticated guest"
          >
            <UserCheck className="w-3 h-3" /> Guest
          </button>

          <div className="h-3.5 w-px bg-slate-800 mx-1 hidden sm:block" />

          {/* Reset Demo Database */}
          <button
            type="button"
            onClick={onResetDatabase}
            className="text-slate-400 hover:text-amber-300 flex items-center gap-1 px-2 py-0.5 rounded hover:bg-slate-900 transition-colors"
            title="Reset verified sample data"
          >
            <RefreshCw className="w-3 h-3" />
            <span className="hidden sm:inline">Reset Sandbox</span>
          </button>

          {/* Supabase SQL reference drawer */}
          <button
            type="button"
            onClick={onOpenSqlModal}
            className="text-blue-400 hover:text-blue-300 flex items-center gap-1 px-2 py-0.5 rounded bg-blue-950/60 border border-blue-900/60 hover:bg-blue-900/50 transition-colors font-medium"
            title="View PostgreSQL DDL & RLS schema for Supabase deployment"
          >
            <Terminal className="w-3 h-3" />
            <span>SQL Schema</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
