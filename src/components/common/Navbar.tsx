import React, { useState } from 'react';
import {
  Rocket,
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
} from 'lucide-react';
import { UserAccount, UserRole } from '../../types';
import { SITE_CONFIG } from '../../config/branding';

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

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => handleNavClick('/')}
          className="flex items-center gap-2.5 text-left focus:outline-none group"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-700 via-blue-600 to-indigo-500 text-white flex items-center justify-center shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <Rocket className="w-5 h-5 -rotate-45" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center">
              <span className="text-xl font-black tracking-tight text-slate-900">{SITE_CONFIG.logo.text}</span>
              <span className="text-xl font-black tracking-tight text-blue-600">{SITE_CONFIG.logo.accentText}</span>
              <span className="ml-1 text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200/60 px-1.5 py-0.2 rounded-full">
                India
              </span>
            </div>
            <span className="text-[10px] font-medium text-slate-500 -mt-1 hidden sm:block">
              {SITE_CONFIG.tagline}
            </span>
          </div>
        </button>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {SITE_CONFIG.navigation.primary.map((item) => {
            const isActive =
              currentRoute === item.path ||
              (item.path !== '/' && currentRoute.startsWith(item.path));
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNavClick(item.path)}
                className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Desktop Right Actions (Auth / Dashboard) */}
        <div className="hidden lg:flex items-center gap-3">
          {currentUser ? (
            <div className="flex items-center gap-2 relative">
              {/* Contextual Primary Action according to role */}
              {currentRole === 'student' && (
                <>
                  <button
                    type="button"
                    onClick={() => handleNavClick('/dashboard/saved')}
                    className="p-2 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-colors relative"
                    title="Saved Opportunities"
                  >
                    <Bookmark className="w-5 h-5" />
                    {savedCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                        {savedCount}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleNavClick('/dashboard')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm ${
                      currentRoute.startsWith('/dashboard')
                        ? 'bg-blue-600 text-white shadow-blue-500/25'
                        : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                    }`}
                  >
                    <GraduationCap className="w-4 h-4" />
                    <span>Dashboard</span>
                    {appliedCount > 0 && (
                      <span className="bg-blue-800 text-blue-100 px-1.5 py-0.2 rounded-full text-[10px]">
                        {appliedCount}
                      </span>
                    )}
                  </button>
                </>
              )}

              {currentRole === 'organizer' && (
                <button
                  type="button"
                  onClick={() => handleNavClick('/organizer')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm ${
                    currentRoute.startsWith('/organizer')
                      ? 'bg-blue-600 text-white shadow-blue-500/25'
                      : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                  }`}
                >
                  <Briefcase className="w-4 h-4" />
                  <span>Organizer Portal</span>
                </button>
              )}

              {currentRole === 'admin' && (
                <button
                  type="button"
                  onClick={() => handleNavClick('/admin')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm ${
                    currentRoute.startsWith('/admin')
                      ? 'bg-purple-600 text-white shadow-purple-500/25'
                      : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
                  }`}
                >
                  <Shield className="w-4 h-4" />
                  <span>Admin Moderation</span>
                </button>
              )}

              {/* User Avatar Menu Dropdown Trigger */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 p-1.5 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all focus:outline-none"
                >
                  <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center">
                    {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <span className="text-xs font-semibold text-slate-800 max-w-[100px] truncate">
                    {currentUser.name ? currentUser.name.split(' ')[0] : 'Account'}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {/* Dropdown Menu */}
                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-xs font-semibold text-slate-900">{currentUser.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{currentUser.email}</p>
                      <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                        {currentRole || 'Student'}
                      </span>
                    </div>

                    <div className="py-1">
                      {currentRole === 'student' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleNavClick('/dashboard')}
                            className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                          >
                            <GraduationCap className="w-4 h-4 text-slate-400" />
                            <span>My Dashboard</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleNavClick('/dashboard/profile')}
                            className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                          >
                            <User className="w-4 h-4 text-slate-400" />
                            <span>Edit Student Profile</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleNavClick('/dashboard/saved')}
                            className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                          >
                            <Bookmark className="w-4 h-4 text-slate-400" />
                            <span>Saved Opportunities</span>
                          </button>
                        </>
                      )}

                      {currentRole === 'organizer' && (
                        <button
                          type="button"
                          onClick={() => handleNavClick('/organizer')}
                          className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                        >
                          <Briefcase className="w-4 h-4 text-slate-400" />
                          <span>Organizer Center</span>
                        </button>
                      )}

                      {currentRole === 'admin' && (
                        <button
                          type="button"
                          onClick={() => handleNavClick('/admin')}
                          className="w-full text-left px-4 py-2 text-xs font-medium text-purple-700 hover:bg-purple-50 flex items-center gap-2"
                        >
                          <Shield className="w-4 h-4 text-purple-500" />
                          <span>Admin Console</span>
                        </button>
                      )}
                    </div>

                    <div className="border-t border-slate-100 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setUserDropdownOpen(false);
                          onLogout();
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2"
                      >
                        <LogOut className="w-4 h-4 text-rose-500" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleNavClick('/login')}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-blue-600 hover:bg-slate-100 transition-colors"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('/signup')}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-500/25 transition-all flex items-center gap-1.5"
              >
                <span>Join Platform</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="flex lg:hidden items-center gap-2">
          {currentUser && (
            <button
              type="button"
              onClick={() => handleNavClick(currentRole === 'organizer' ? '/organizer' : currentRole === 'admin' ? '/admin' : '/dashboard')}
              className="p-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
            >
              <User className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-6 space-y-3 animate-in fade-in slide-in-from-top-2 duration-150">
          <nav className="flex flex-col gap-1">
            {SITE_CONFIG.navigation.primary.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNavClick(item.path)}
                className={`text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  currentRoute === item.path
                    ? 'bg-blue-50 text-blue-700 font-bold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            {currentUser ? (
              <>
                <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-900">{currentUser.name}</p>
                    <p className="text-[11px] text-slate-500">{currentUser.email}</p>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-white border border-slate-200 text-slate-700 px-2 py-0.5 rounded-md">
                    {currentRole}
                  </span>
                </div>
                {currentRole === 'student' && (
                  <button
                    type="button"
                    onClick={() => handleNavClick('/dashboard')}
                    className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-blue-600 text-white text-center shadow-xs"
                  >
                    Go to Student Dashboard
                  </button>
                )}
                {currentRole === 'organizer' && (
                  <button
                    type="button"
                    onClick={() => handleNavClick('/organizer')}
                    className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-blue-600 text-white text-center shadow-xs"
                  >
                    Go to Organizer Portal
                  </button>
                )}
                {currentRole === 'admin' && (
                  <button
                    type="button"
                    onClick={() => handleNavClick('/admin')}
                    className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-purple-600 text-white text-center shadow-xs"
                  >
                    Go to Admin Dashboard
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onLogout();
                  }}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 text-center"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleNavClick('/login')}
                  className="w-full py-2.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 text-center"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('/signup')}
                  className="w-full py-2.5 rounded-xl text-xs font-bold bg-blue-600 text-white text-center"
                >
                  Join Platform
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
