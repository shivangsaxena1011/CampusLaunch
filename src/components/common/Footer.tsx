import React from 'react';
import { Rocket, Heart, Mail, MapPin, ShieldCheck, Terminal } from 'lucide-react';

interface FooterProps {
  navigate: (path: string) => void;
  onOpenSqlModal: () => void;
}

export const Footer: React.FC<FooterProps> = ({ navigate, onOpenSqlModal }) => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 pt-16 pb-12 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex items-center gap-2.5 text-left focus:outline-none"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/20">
                <Rocket className="w-5 h-5 -rotate-45" />
              </div>
              <div className="flex items-center">
                <span className="text-xl font-black tracking-tight text-white">Campus</span>
                <span className="text-xl font-black tracking-tight text-blue-400">Launch</span>
              </div>
            </button>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Discover verified hackathons, practical internships, and technical challenges curated for university students and developers across India.
            </p>
            <div className="pt-2 flex items-center gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-blue-400" /> Bhopal, Madhya Pradesh, India
              </span>
              <span className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-blue-400" /> support@campuslaunch.in
              </span>
            </div>
          </div>

          {/* Opportunities Column */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Explore
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/hackathons')}
                  className="hover:text-white transition-colors"
                >
                  All Hackathons
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/internships')}
                  className="hover:text-white transition-colors"
                >
                  Paid Internships
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/hackathons?category=AI+%2F+Machine+Learning')}
                  className="hover:text-white transition-colors"
                >
                  AI & ML Challenges
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/internships?mode=online')}
                  className="hover:text-white transition-colors"
                >
                  Remote Internships
                </button>
              </li>
            </ul>
          </div>

          {/* Student Hub Column */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Students & Clubs
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/resources')}
                  className="hover:text-white transition-colors"
                >
                  Student Resource Guides
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/organizations')}
                  className="hover:text-white transition-colors"
                >
                  For College Tech Clubs
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="hover:text-white transition-colors"
                >
                  Application Tracker
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                  className="hover:text-white transition-colors"
                >
                  Student Helpdesk
                </button>
              </li>
            </ul>
          </div>

          {/* Trust & Architecture Column */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Platform & Legal
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/about')}
                  className="hover:text-white transition-colors"
                >
                  About Our Mission
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/privacy')}
                  className="hover:text-white transition-colors"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/terms')}
                  className="hover:text-white transition-colors"
                >
                  Terms of Service
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenSqlModal}
                  className="text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1"
                >
                  <Terminal className="w-3 h-3" /> Supabase SQL Reference
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <span>© 2026 CampusLaunch Technologies Pvt. Ltd.</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              Crafted with <Heart className="w-3 h-3 text-rose-500 fill-rose-500" /> for Indian Tech Campuses
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> 100% Verified Listings Guarantee
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
