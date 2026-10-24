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
  Sparkles,
} from 'lucide-react';
import { UserAccount, UserRole } from '../../types';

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

  const navLinks = [
    { label: 'Hackathons', path: '/hackathons' },
    { label: 'Internships', path: '/internships' },
    { label: 'Student Resources', path: '/resources' },
    { label: 'For Organizations', path: '/organizations' },
    { label: 'About', path: '/about' },
    { label: 'Contact', path: '/contact' },
  ];

  const handleNavClick = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  };

  return (
    <header className="sticky top-8 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => handleNavClick('/')}
          className="flex items-center gap-2.5 text-left focus:outline-none group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-700 via-blue-600 to-indigo-500 text-white flex items-center justify-center shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <Rocket className="w-5 h-5 -rotate-45" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center">
              <span className="text-xl font-black tracking-tight text-slate-900">Campus</span>
              <span className="text-xl font-black tracking-tight text-blue-600">Launch</span>
              <span className="ml-1 text-[10px] font-bold uppercase tracking-wider bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full">
                India
              </span>
            </div>
            <span className="text-[10px] font-medium text-slate-500 -mt-1 hidden sm:block">
              Verified Student Opportunities
            </span>
          </div>
        </button>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((item) => {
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
                  <img
                    src={currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100'}
                    alt={currentUser.name}
                    className="w-7 h-7 rounded-lg object-cover"
                  />
                  <span className="text-xs font-semibold text-slate-800 max-w-[100px] truncate">
                    {currentUser.name.split(' ')[0]}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {/* Dropdown Menu */}
                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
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
                          <span>Platform Admin</span>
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
                        className="w-full text-left px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2"
                      >
                        <LogOut className="w-4 h-4" />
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
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('/signup')}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm shadow-blue-500/20 transition-all flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Join CampusLaunch</span>
              </button>
            </div>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex items-center gap-2 lg:hidden">
          {currentUser && (
            <button
              type="button"
              onClick={() => handleNavClick(currentRole === 'organizer' ? '/organizer' : currentRole === 'admin' ? '/admin' : '/dashboard')}
              className="p-2 rounded-lg bg-blue-50 text-blue-600 font-semibold text-xs flex items-center gap-1"
            >
              {currentRole === 'organizer' ? <Briefcase className="w-4 h-4" /> : currentRole === 'admin' ? <Shield className="w-4 h-4" /> : <GraduationCap className="w-4 h-4" />}
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-2 shadow-lg">
          <div className="space-y-1">
            {navLinks.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNavClick(item.path)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold ${
                  currentRoute === item.path ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100">
            {currentUser ? (
              <div className="space-y-2">
                <div className="px-3 py-2 bg-slate-50 rounded-xl">
                  <p className="text-xs font-bold text-slate-900">{currentUser.name}</p>
                  <p className="text-[11px] text-slate-500">{currentUser.email}</p>
                </div>
                {currentRole === 'student' && (
                  <button
                    type="button"
                    onClick={() => handleNavClick('/dashboard')}
                    className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-blue-600 hover:bg-blue-50"
                  >
                    Student Dashboard
                  </button>
                )}
                {currentRole === 'organizer' && (
                  <button
                    type="button"
                    onClick={() => handleNavClick('/organizer')}
                    className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-blue-600 hover:bg-blue-50"
                  >
                    Organizer Portal
                  </button>
                )}
                {currentRole === 'admin' && (
                  <button
                    type="button"
                    onClick={() => handleNavClick('/admin')}
                    className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-purple-600 hover:bg-purple-50"
                  >
                    Admin Moderation
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onLogout();
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-rose-600 hover:bg-rose-50"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleNavClick('/login')}
                  className="w-full py-2.5 rounded-xl text-center text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('/signup')}
                  className="w-full py-2.5 rounded-xl text-center text-xs font-bold bg-blue-600 text-white hover:bg-blue-700"
                >
                  Join Free
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
