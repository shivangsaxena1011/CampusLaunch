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

  const linkCls = (path: string) =>
    `px-3.5 py-2 rounded-full text-sm font-medium transition-all ${
      currentRoute === path || (path !== '/' && currentRoute.startsWith(path))
        ? 'bg-[#8B5CF6]/20 text-white'
        : 'text-slate-300 hover:text-white hover:bg-white/5'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-[#080713]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <button type="button" onClick={() => handleNavClick('/')} className="group flex shrink-0 items-center gap-3 text-left" aria-label="Youth Forge CampusLaunch home">
          <CampusLaunchLogo variant="icon" height={38} />
          <span className="leading-none">
            <span className="block text-[9px] font-bold uppercase tracking-[0.3em] text-[#A78BFA]">Youth Forge</span>
            <span className="font-display block text-[19px] font-bold tracking-tight text-white">
              Campus<span className="forge-gradient-text">Launch</span>
            </span>
          </span>
        </button>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {SITE_CONFIG.navigation.primary.map((item) => (
            <button key={item.path} type="button" onClick={() => handleNavClick(item.path)} className={linkCls(item.path)}>
              {item.label}
            </button>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-2 lg:flex">
          {currentUser ? (
            <>
              {currentRole === 'student' && (
                <button
                  type="button"
                  onClick={() => handleNavClick('/dashboard/saved')}
                  className="relative rounded-full p-2.5 text-slate-300 transition hover:bg-white/5 hover:text-white"
                  title="Saved opportunities"
                  aria-label={`Saved opportunities (${savedCount})`}
                >
                  <Bookmark className="h-5 w-5" />
                  {savedCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#8B5CF6] px-1 text-[9px] font-bold text-white">
                      {savedCount}
                    </span>
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={() => handleNavClick(roleHome(currentRole))}
                className="inline-flex items-center gap-2 rounded-full bg-[#8B5CF6] px-4 py-2.5 text-xs font-bold text-white shadow-[0_6px_24px_rgba(139,92,246,0.4)] transition hover:bg-[#7c3aed]"
              >
                {currentRole === 'admin' ? <Shield className="h-4 w-4" /> : currentRole === 'client' ? <Briefcase className="h-4 w-4" /> : currentRole === 'mentor' ? <FolderKanban className="h-4 w-4" /> : <GraduationCap className="h-4 w-4" />}
                {roleLabel === 'Student' ? 'Dashboard' : roleLabel === 'Organizer' ? 'Organizer Portal' : roleLabel === 'Client' ? 'Client Dashboard' : roleLabel === 'Mentor' ? 'Project Workspace' : 'Admin Console'}
                {currentRole === 'student' && appliedCount > 0 && (
                  <span className="rounded-full bg-white/20 px-1.5 py-0.2 text-[10px]">{appliedCount}</span>
                )}
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 rounded-full border border-white/12 py-1.5 pl-1.5 pr-3 transition hover:bg-white/5"
                  aria-haspopup="menu"
                  aria-expanded={userDropdownOpen}
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#22D3EE] text-[11px] font-bold text-white">
                    {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                  </span>
                  <span className="max-w-[100px] truncate text-xs font-semibold text-slate-100">
                    {currentUser.name ? currentUser.name.split(' ')[0] : 'Account'}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                </button>
                {userDropdownOpen && (
                  <div className="absolute right-0 z-50 mt-2 w-60 rounded-2xl border border-white/10 bg-[#120D24] py-2 shadow-2xl" role="menu">
                    <div className="border-b border-white/8 px-4 py-2.5">
                      <p className="text-xs font-semibold text-white">{currentUser.name}</p>
                      <p className="truncate text-[11px] text-slate-400">{currentUser.email}</p>
                      <span className="mt-1 inline-block rounded-md bg-[#8B5CF6]/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#A78BFA]">
                        {roleLabel}
                      </span>
                    </div>
                    <div className="py-1">
                      <button type="button" onClick={() => handleNavClick(roleHome(currentRole))} className="flex w-full items-center gap-2 px-4 py-2 text-left text-xs font-medium text-slate-200 hover:bg-white/5" role="menuitem">
                        <LayoutDashboard className="h-4 w-4 text-[#22D3EE]" /> My workspace
                      </button>
                      {currentRole === 'student' && (
                        <>
                          <button type="button" onClick={() => handleNavClick('/dashboard/profile')} className="flex w-full items-center gap-2 px-4 py-2 text-left text-xs font-medium text-slate-200 hover:bg-white/5" role="menuitem">
                            <User className="h-4 w-4 text-[#22D3EE]" /> Edit profile
                          </button>
                          <button type="button" onClick={() => handleNavClick('/projects')} className="flex w-full items-center gap-2 px-4 py-2 text-left text-xs font-medium text-slate-200 hover:bg-white/5" role="menuitem">
                            <FolderKanban className="h-4 w-4 text-[#22D3EE]" /> Assigned projects
                          </button>
                        </>
                      )}
                      {(currentRole === 'mentor' || currentRole === 'student') && (
                        <button type="button" onClick={() => handleNavClick('/projects')} className="flex w-full items-center gap-2 px-4 py-2 text-left text-xs font-medium text-slate-200 hover:bg-white/5" role="menuitem">
                          <FolderKanban className="h-4 w-4 text-[#22D3EE]" /> Project workspace
                        </button>
                      )}
                    </div>
                    <div className="border-t border-white/8 pt-1">
                      <button
                        type="button"
                        onClick={() => { setUserDropdownOpen(false); onLogout(); }}
                        className="flex w-full items-center gap-2 px-4 py-2 text-left text-xs font-semibold text-rose-400 hover:bg-white/5"
                        role="menuitem"
                      >
                        <LogOut className="h-4 w-4" /> Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <button type="button" onClick={() => handleNavClick('/login')} className="rounded-full px-4 py-2 text-xs font-bold text-slate-200 transition hover:bg-white/5 hover:text-white">
                Sign in
              </button>
              <button type="button" onClick={() => handleNavClick('/signup')} className="inline-flex items-center gap-1.5 rounded-full bg-[#8B5CF6] px-4 py-2.5 text-xs font-bold text-white shadow-[0_6px_24px_rgba(139,92,246,0.4)] transition hover:bg-[#7c3aed]">
                Get started <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <div className="flex items-center gap-2 lg:hidden">
          {currentUser && (
            <button type="button" onClick={() => handleNavClick(roleHome(currentRole))} className="rounded-full bg-[#8B5CF6] p-2.5 text-white" aria-label="Open my workspace">
              <User className="h-4 w-4" />
            </button>
          )}
          <button type="button" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="rounded-full p-2.5 text-slate-200 hover:bg-white/5" aria-label="Toggle navigation menu" aria-expanded={mobileMenuOpen}>
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-white/8 bg-[#0d0a1c] px-4 pb-6 pt-3 lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {SITE_CONFIG.navigation.primary.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNavClick(item.path)}
                className={`rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${currentRoute === item.path ? 'bg-[#8B5CF6]/20 text-white' : 'text-slate-300 hover:bg-white/5'}`}
              >
                {item.label}
              </button>
            ))}
          </nav>
          <div className="mt-4 border-t border-white/8 pt-4">
            {currentUser ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between rounded-xl bg-white/[0.04] px-3.5 py-2.5">
                  <div>
                    <p className="text-xs font-bold text-white">{currentUser.name}</p>
                    <p className="text-[11px] text-slate-400">{currentUser.email}</p>
                  </div>
                  <span className="rounded-md bg-[#8B5CF6]/20 px-2 py-0.5 text-[10px] font-bold uppercase text-[#A78BFA]">{roleLabel}</span>
                </div>
                <button type="button" onClick={() => handleNavClick(roleHome(currentRole))} className="w-full rounded-xl bg-[#8B5CF6] py-2.5 text-center text-xs font-bold text-white">
                  Open my workspace
                </button>
                <button
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); onLogout(); }}
                  className="w-full rounded-xl bg-white/[0.04] py-2.5 text-center text-xs font-semibold text-rose-400"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => handleNavClick('/login')} className="rounded-xl bg-white/[0.05] py-2.5 text-center text-xs font-bold text-slate-100">Sign in</button>
                <button type="button" onClick={() => handleNavClick('/signup')} className="rounded-xl bg-[#8B5CF6] py-2.5 text-center text-xs font-bold text-white">Get started</button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
