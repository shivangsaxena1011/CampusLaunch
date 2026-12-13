import React from 'react';
import { Terminal, GitBranch, ShieldCheck } from 'lucide-react';
import { SITE_CONFIG } from '../../config/branding';
import { CampusLaunchLogo } from './CampusLaunchLogo';

interface FooterProps {
  navigate: (path: string) => void;
  onOpenSqlModal: () => void;
}

export const Footer: React.FC<FooterProps> = ({ navigate, onOpenSqlModal }) => {
  const col = (title: string, links: { label: string; path: string }[]) => (
    <div>
      <h4 className="mb-4 text-[11px] font-bold uppercase tracking-[0.22em] text-slate-100">{title}</h4>
      <ul className="space-y-2.5 text-[13px]">
        {links.map((link) => (
          <li key={link.label}>
            {link.path.startsWith('http') ? (
              <a href={link.path} target="_blank" rel="noopener noreferrer" className="text-slate-400 transition hover:text-[#22D3EE]">
                {link.label}
              </a>
            ) : (
              <button type="button" onClick={() => navigate(link.path)} className="text-slate-400 transition hover:text-[#22D3EE]">
                {link.label}
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <footer className="border-t border-white/8 bg-[#060510] pt-16 text-slate-400">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 border-b border-white/8 pb-12 md:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-2">
            <button type="button" onClick={() => navigate('/')} className="flex items-center gap-3 text-left" aria-label="Youth Forge CampusLaunch home">
              <CampusLaunchLogo variant="icon" height={40} />
              <span className="leading-none">
                <span className="block text-[9px] font-bold uppercase tracking-[0.3em] text-[#A78BFA]">Youth Forge</span>
                <span className="font-display block text-xl font-bold tracking-tight text-white">
                  Campus<span className="forge-gradient-text">Launch</span>
                </span>
              </span>
            </button>
            <p className="max-w-sm text-[13px] leading-relaxed">{SITE_CONFIG.description}</p>
            <p className="text-[12px] font-semibold text-[#22D3EE]">{SITE_CONFIG.parentTagline}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={SITE_CONFIG.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3.5 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:border-[#22D3EE]/50 hover:text-white"
              >
                <GitBranch className="h-3.5 w-3.5" /> Source code
              </a>
              <button
                type="button"
                onClick={onOpenSqlModal}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3.5 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:border-[#8B5CF6]/50 hover:text-white"
              >
                <Terminal className="h-3.5 w-3.5 text-[#A78BFA]" /> Database schema
              </button>
            </div>
          </div>

          {col('For Students', SITE_CONFIG.navigation.footerStudents)}
          {col('For Business', SITE_CONFIG.navigation.footerBusiness)}

          <div>
            <h4 className="mb-4 text-[11px] font-bold uppercase tracking-[0.22em] text-slate-100">Company & Legal</h4>
            <ul className="space-y-2.5 text-[13px]">
              {SITE_CONFIG.navigation.footerLegal.map((link) => (
                <li key={link.label}>
                  {link.path.startsWith('http') ? (
                    <a href={link.path} target="_blank" rel="noopener noreferrer" className="text-slate-400 transition hover:text-[#22D3EE]">{link.label}</a>
                  ) : (
                    <button type="button" onClick={() => navigate(link.path)} className="text-slate-400 transition hover:text-[#22D3EE]">{link.label}</button>
                  )}
                </li>
              ))}
              <li>
                <button type="button" onClick={() => navigate('/about')} className="text-slate-400 transition hover:text-[#22D3EE]">About Youth Forge</button>
              </li>
            </ul>
            <p className="mt-5 flex items-start gap-2 text-[11px] leading-relaxed text-slate-500">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              Access-controlled database (RLS). Roles are assigned server-side; your data is never sold.
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 py-7 text-[12px] text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} {SITE_CONFIG.parent} — {SITE_CONFIG.name}. All rights reserved.</p>
          <p>{SITE_CONFIG.parentTagline}</p>
        </div>
      </div>
    </footer>
  );
};
