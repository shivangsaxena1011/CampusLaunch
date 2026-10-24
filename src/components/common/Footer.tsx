import React from 'react';
import { Mail, MapPin, ShieldCheck, Terminal, Heart } from 'lucide-react';
import { SITE_CONFIG } from '../../config/branding';
import { CampusLaunchLogo } from './CampusLaunchLogo';

interface FooterProps {
  navigate: (path: string) => void;
  onOpenSqlModal: () => void;
}

export const Footer: React.FC<FooterProps> = ({ navigate, onOpenSqlModal }) => {
  return (
    <footer className="bg-slate-50 text-slate-600 border-t border-slate-200 pt-16 pb-12 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-200">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex items-center text-left focus:outline-none group hover:opacity-90 transition-opacity"
            >
              <CampusLaunchLogo variant="full" showTagline={true} height={44} />
            </button>
            <p className="text-xs text-slate-500 leading-relaxed max-w-sm">
              {SITE_CONFIG.description}
            </p>
            <div className="pt-2 flex flex-col gap-2 text-xs text-slate-500">
              <span className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
                <span>{SITE_CONFIG.contact.address}</span>
              </span>
              <span className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-blue-600 shrink-0" />
                <span>{SITE_CONFIG.contact.supportEmail}</span>
              </span>
            </div>
          </div>

          {/* Students Column */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">
              For Students
            </h4>
            <ul className="space-y-2.5 text-xs">
              {SITE_CONFIG.navigation.footerStudents.map((link) => (
                <li key={link.label}>
                  <button
                    type="button"
                    onClick={() => navigate(link.path)}
                    className="hover:text-blue-600 transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Colleges & Organizers Column */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">
              Colleges & Orgs
            </h4>
            <ul className="space-y-2.5 text-xs">
              {SITE_CONFIG.navigation.footerColleges.map((link) => (
                <li key={link.label}>
                  <button
                    type="button"
                    onClick={() => navigate(link.path)}
                    className="hover:text-blue-600 transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Governance & Compliance */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">
              Compliance & Legal
            </h4>
            <ul className="space-y-2.5 text-xs">
              {SITE_CONFIG.navigation.footerLegal.map((link) => (
                <li key={link.label}>
                  <button
                    type="button"
                    onClick={() => navigate(link.path)}
                    className="hover:text-blue-600 transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
              <li className="pt-2">
                <button
                  type="button"
                  onClick={onOpenSqlModal}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-blue-300 text-[11px] font-semibold text-slate-700 hover:text-blue-600 shadow-2xs transition-colors"
                >
                  <Terminal className="w-3.5 h-3.5 text-blue-600" />
                  <span>Supabase SQL Script</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span>© {new Date().getFullYear()} {SITE_CONFIG.legalName}. All rights reserved.</span>
          </div>

          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5 text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>{SITE_CONFIG.badges.dpdpNotice}</span>
            </span>
            <span className="flex items-center gap-1 text-slate-400">
              Made with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 mx-0.5" /> for Indian Tech Campuses
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
