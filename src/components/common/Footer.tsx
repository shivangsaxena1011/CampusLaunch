import React from 'react';
import { ShieldCheck, Database } from 'lucide-react';
import { SITE_CONFIG } from '../../config/branding';
import { CampusLaunchLogo } from './CampusLaunchLogo';

const CURRENT_YEAR = new Date().getFullYear();

interface FooterProps {
  navigate: (path: string) => void;
  onOpenSqlModal?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ navigate, onOpenSqlModal }) => {
  const renderCol = (title: string, links: { label: string; path: string }[]) => (
    <div>
      <h4 className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-300">{title}</h4>
      <ul className="space-y-2.5 text-sm">
        {links.map((link) => (
          <li key={link.label}>
            {link.path.startsWith('http') ? (
              <a
                href={link.path}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-400 transition-colors hover:text-blue-400"
              >
                {link.label}
              </a>
            ) : (
              <button
                type="button"
                onClick={() => navigate(link.path)}
                className="text-slate-400 transition-colors hover:text-blue-400 text-left"
              >
                {link.label}
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800/80">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <CampusLaunchLogo variant="full" theme="dark" height={40} showTagline />
            <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-400">
              {SITE_CONFIG.description}
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-slate-300">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                Verified Listing Standards
              </span>
              {onOpenSqlModal && (
                <button
                  type="button"
                  onClick={onOpenSqlModal}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 hover:border-blue-500/40 text-slate-400 hover:text-blue-300 transition-colors"
                >
                  <Database className="w-3.5 h-3.5" />
                  Backend Schema
                </button>
              )}
            </div>
          </div>

          <div className="md:col-span-2">{renderCol('For Students', SITE_CONFIG.navigation.footerStudents)}</div>
          <div className="md:col-span-2">{renderCol('For Partners', SITE_CONFIG.navigation.footerOrganizers)}</div>
          <div className="md:col-span-3">{renderCol('Company & Legal', SITE_CONFIG.navigation.footerLegal)}</div>
        </div>

        <div className="mt-12 border-t border-slate-800/80 pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>&copy; {CURRENT_YEAR} {SITE_CONFIG.name}. Empowering students through practical internships and guided projects.</p>
          <p className="text-slate-500">Privacy-conscious · No fabricated listings · Student-first</p>
        </div>
      </div>
    </footer>
  );
};
