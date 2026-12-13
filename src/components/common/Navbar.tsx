import React, { useState } from 'react';
import {
  Menu,
  X,
  User,
  LogOut,
  GraduationCap,
  Briefcase,
  Shield,
  Bookmark,
  ChevronDown,
  ArrowRight,
  FolderKanban,
  LayoutDashboard,
} from 'lucide-react';
import { UserAccount, UserRole } from '../../types';
import { SITE_CONFIG } from '../../config/branding';
import { CampusLaunchLogo } from './CampusLaunchLogo';
import { roleHome } from '../../utils/storage';

interface NavbarProps {
  currentRoute: string;
  navigate: (path: string) => void;
  currentUser: UserAccount | null;
  currentRole: UserRole | null;
  savedCount: number;
  appliedCount: number;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRoute,
  navigate,
  currentUser,
  currentRole,
  savedCount,
  appliedCount,
  onLogout,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const handleNavClick = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  };

  const roleLabel = currentRole ? currentRole[0].toUpperCase() + currentRole.slice(1) : 'Student';

  const isRouteActive = (path: string) =>
    path === '/' ? currentRoute === '/' : currentRoute === path || currentRoute.startsWith(`${path}/`);

  const linkCls = (path: string) =>
    `px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
      isRouteActive(path)
        ? 'bg-blue-50 text-blue-700 font-semibold'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Standalone Brand Mark */}
        <button
          type="button"
          onClick={() => handleNavClick('/')}
          className="flex items-center text-left focus:outline-none rounded-lg py-1"
          aria-label="CampusLaunch Home"
        >
          <CampusLaunchLogo variant="compact" theme="light" height={34} />
        </button>

        {/* Primary Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary navigation">
          {SITE_CONFIG.navigation.primary.map((item) => (
            <button
              key={item.path}
              type="button"
              onClick={() => handleNavClick(item.path)}
              className={linkCls(item.path)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-2.5">
          {currentUser && currentRole ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setUserDropdownOpen((o) => !o)}
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border border-slate-200 bg-white hover:bg-slate-50 shadow-sm transition-all text-slate-900"
                aria-expanded={userDropdownOpen}
                aria-haspopup="menu"
              >
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
                <div className="text-left hidden xl:block">
                  <div className="text-xs font-semibold leading-tight max-w-[120px] truncate">{currentUser.name}</div>
                  <div className="text-[10px] text-blue-600 font-semibold leading-tight">{roleLabel}</div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {userDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setUserDropdownOpen(false)} />
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60 py-2 z-50 text-slate-800"
                  >
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-xs font-semibold text-slate-900 truncate">{currentUser.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{currentUser.email}</p>
                      <span className="inline-block mt-1.5 text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                        {roleLabel} Account
                      </span>
                    </div>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleNavClick(roleHome(currentRole))}
                      className="w-full px-4 py-2.5 text-left text-sm flex items-center gap-2.5 text-slate-700 hover:bg-blue-50/70 hover:text-blue-700"
                    >
                      {currentRole === 'admin' ? (
                        <Shield className="w-4 h-4 text-blue-600" />
                      ) : currentRole === 'organizer' ? (
                        <Briefcase className="w-4 h-4 text-blue-600" />
                      ) : currentRole === 'client' ? (
                        <FolderKanban className="w-4 h-4 text-blue-600" />
                      ) : (
                        <GraduationCap className="w-4 h-4 text-blue-600" />
                      )}
                      <span>My {roleLabel} Workspace</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleNavClick('/apply')}
                      className="w-full px-4 py-2 text-left text-sm flex items-center gap-2.5 text-slate-700 hover:bg-blue-50/70 hover:text-blue-700"
                    >
                      <LayoutDashboard className="w-4 h-4 text-slate-400" />
                      <span>Apply for Internship</span>
                    </button>

                    {currentRole === 'student' && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => handleNavClick('/dashboard/saved')}
                        className="w-full px-4 py-2 text-left text-sm flex items-center justify-between text-slate-700 hover:bg-blue-50/70"
                      >
                        <span className="flex items-center gap-2.5">
                          <Bookmark className="w-4 h-4 text-slate-400" />
                          Saved &amp; Applied
                        </span>
                        <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
                          {savedCount}/{appliedCount}
                        </span>
                      </button>
                    )}

                    <div className="border-t border-slate-100 mt-1.5 pt-1.5">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setUserDropdownOpen(false);
                          onLogout();
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-rose-600 hover:bg-rose-50 flex items-center gap-2.5"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleNavClick('/login')}
                className="px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-blue-700 transition-colors rounded-lg"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('/internships')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-sm shadow-blue-600/20 transition-all"
              >
                Explore Internships
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((o) => !o)}
          className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1 shadow-lg">
          {SITE_CONFIG.navigation.primary.map((item) => (
            <button
              key={item.path}
              type="button"
              onClick={() => handleNavClick(item.path)}
              className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-medium ${
                isRouteActive(item.path) ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleNavClick('/apply')}
            className="w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Apply for Internship
          </button>

          <div className="pt-3 mt-2 border-t border-slate-100 space-y-2">
            {currentUser && currentRole ? (
              <>
                <button
                  type="button"
                  onClick={() => handleNavClick(roleHome(currentRole))}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-blue-50 text-blue-700 text-sm font-semibold flex items-center gap-2"
                >
                  <User className="w-4 h-4" /> My {roleLabel} Workspace
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onLogout();
                  }}
                  className="w-full px-3.5 py-2.5 rounded-lg text-rose-600 bg-rose-50 text-sm font-medium text-left flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleNavClick('/login')}
                  className="px-3.5 py-2.5 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('/signup')}
                  className="px-3.5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold"
                >
                  Create Account
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
