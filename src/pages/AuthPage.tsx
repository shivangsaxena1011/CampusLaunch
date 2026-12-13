import React, { useEffect, useState } from 'react';
import {
  Mail,
  Lock,
  User,
  GraduationCap,
  Briefcase,
  Building2,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  DatabaseZap,
} from 'lucide-react';
import { UserAccount, UserRole } from '../types';
import { supabase, isSupabaseConfigured, fetchUserRoleFromDatabase } from '../lib/supabase';
import { SITE_CONFIG } from '../config/branding';
import { BACKEND_NOT_CONFIGURED_MSG } from '../lib/repository';
import { roleHome } from '../utils/storage';
import { CampusLaunchLogo } from '../components/common/CampusLaunchLogo';

interface AuthPageProps {
  initialMode: 'login' | 'signup';
  navigate: (path: string) => void;
  onAuthenticated: (account: UserAccount) => void;
  notify: (msg: string, type?: 'success' | 'info' | 'error' | 'warning') => void;
}

/** Roles a user may *request* at sign-up. admin/mentor are never self-assigned. */
type RequestableRole = 'student' | 'client' | 'organizer';

export const AuthPage: React.FC<AuthPageProps> = ({ initialMode, navigate, onAuthenticated, notify }) => {
  const [isLogin, setIsLogin] = useState(initialMode === 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<RequestableRole>('student');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSubmitted, setForgotSubmitted] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') setRecoveryMode(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const resolveAccount = async (userId: string, displayName: string, userEmail: string, createdAt: string): Promise<UserAccount> => {
    // Authorization comes from the server-side user_roles table only.
    // user_metadata.role is deliberately never read here.
    const dbRole = await fetchUserRoleFromDatabase(userId);
    return {
      id: userId,
      name: displayName || userEmail.split('@')[0] || 'User',
      email: userEmail,
      role: (dbRole as UserRole) || 'student',
      createdAt,
    };
  };

  const handleGoogleSignIn = async () => {
    if (!supabase) {
      notify(BACKEND_NOT_CONFIGURED_MSG, 'error');
      return;
    }
    // Remember the account type chosen on the Register tab only (a
    // non-sensitive preference, cleared after use). After the OAuth
    // redirect, App.tsx claims this role server-side via
    // claim_self_service_role — Google itself supplies name/email only.
    try {
      if (!isLogin) sessionStorage.setItem('yf_oauth_role', role);
      else sessionStorage.removeItem('yf_oauth_role');
    } catch {
      /* storage unavailable — account simply defaults to student */
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/login`,
        queryParams: { access_type: 'offline', prompt: 'consent' },
      },
    });
    if (error) notify(error.message, 'error');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      notify(BACKEND_NOT_CONFIGURED_MSG, 'error');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      notify('Please enter a valid email address.', 'error');
      return;
    }
    if (password.length < 8) {
      notify('Password must be at least 8 characters.', 'error');
      return;
    }
    setIsSubmitting(true);
    try {
      if (isLogin) {
        const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) {
          notify(error.message, 'error');
          return;
        }
        if (data.user) {
          const account = await resolveAccount(
            data.user.id,
            (data.user.user_metadata?.full_name as string) || '',
            data.user.email || email.trim(),
            data.user.created_at
          );
          onAuthenticated(account);
          notify(`Welcome back, ${account.name}!`, 'success');
          navigate(roleHome(account.role));
        }
      } else {
        if (!name.trim()) {
          notify('Please enter your full name.', 'error');
          return;
        }
        if (password !== confirmPassword) {
          notify('Passwords do not match.', 'error');
          return;
        }
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: name.trim(),
              // Whitelisted request only — the DB trigger provisions the
              // real role server-side and ignores anything else.
              requested_role: role,
            },
            emailRedirectTo: `${window.location.origin}/login`,
          },
        });
        if (error) {
          notify(error.message, 'error');
          return;
        }
        if (data.user && data.session) {
          const account = await resolveAccount(data.user.id, name.trim(), email.trim(), data.user.created_at);
          onAuthenticated(account);
          notify(`Account created! Welcome to ${SITE_CONFIG.name}, ${name.trim()}.`, 'success');
          navigate(roleHome(account.role));
        } else {
          notify('Registration received! Please check your email inbox to verify your account.', 'success');
          setIsLogin(true);
        }
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Authentication failed. Please try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      notify(BACKEND_NOT_CONFIGURED_MSG, 'error');
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(forgotEmail.trim(), {
      redirectTo: `${window.location.origin}/login`,
    });
    if (error) {
      notify(error.message, 'error');
      return;
    }
    setForgotSubmitted(true);
    notify('Password reset instructions sent if the account exists.', 'info');
  };

  const handleSetNewPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    if (newPassword.length < 8) {
      notify('Password must be at least 8 characters.', 'error');
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      notify(error.message, 'error');
      return;
    }
    setRecoveryMode(false);
    notify('Password updated. You are signed in.', 'success');
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      const account = await resolveAccount(data.user.id, '', data.user.email || '', data.user.created_at);
      onAuthenticated(account);
      navigate(roleHome(account.role));
    }
  };

  const inputCls =
    'w-full rounded-xl border border-white/12 bg-white/[0.04] py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[#22D3EE]';
  const labelCls = 'mb-1 block text-[12px] font-bold text-slate-300';

  const roleOptions: { id: RequestableRole; label: string; sub: string; icon: React.ElementType }[] = [
    { id: 'student', label: 'Student', sub: 'Apply & build', icon: GraduationCap },
    { id: 'client', label: 'Client', sub: 'Start a project', icon: Briefcase },
    { id: 'organizer', label: 'Organizer', sub: 'Post listings', icon: Building2 },
  ];

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="mb-6 text-center">
        <CampusLaunchLogo variant="icon" height={52} className="mx-auto" />
        <h1 className="font-display mt-3 text-2xl font-bold text-slate-900">
          {recoveryMode ? 'Set a new password' : isLogin ? `Sign in to ${SITE_CONFIG.name}` : 'Create your account'}
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          {SITE_CONFIG.parent} · {SITE_CONFIG.tagline}
        </p>
      </div>

      {!isSupabaseConfigured ? (
        <div className="space-y-4 rounded-3xl border border-amber-200 bg-amber-50 p-6 text-center" role="alert">
          <DatabaseZap className="mx-auto h-9 w-9 text-amber-600" />
          <h2 className="text-sm font-bold text-amber-900">Authentication backend not connected</h2>
          <p className="text-xs leading-relaxed text-amber-800">
            This deployment has no Supabase URL/key configured, so accounts cannot be created or verified
            here. We deliberately do not fall back to browser-local accounts — that would fake security.
            Set <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
            <code className="font-mono">VITE_SUPABASE_ANON_KEY</code>, apply{' '}
            <code className="font-mono">supabase/migrations/</code>, and redeploy.
          </p>
          <button type="button" onClick={() => navigate('/')} className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white">
            Back to home
          </button>
        </div>
      ) : (
        <div className="rounded-3xl bg-[#120D24] p-6 shadow-2xl shadow-[#8B5CF6]/10 sm:p-8">
          {recoveryMode ? (
            <form onSubmit={handleSetNewPassword} className="space-y-4">
              <div>
                <label htmlFor="new-pw" className={labelCls}>New password (8+ characters)</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input id="new-pw" type="password" required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={inputCls} placeholder="New password" />
                </div>
              </div>
              <button type="submit" className="w-full rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#7c3aed] py-3 text-sm font-bold text-white transition hover:brightness-110">
                Update password
              </button>
            </form>
          ) : showForgotPassword ? (
            forgotSubmitted ? (
              <div className="space-y-3 py-4 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
                <p className="text-sm font-bold text-white">Reset email dispatched</p>
                <p className="text-xs text-slate-400">Check your inbox and follow the link to choose a new password.</p>
                <button type="button" onClick={() => { setShowForgotPassword(false); setIsLogin(true); }} className="rounded-xl bg-white/8 px-4 py-2 text-xs font-bold text-white hover:bg-white/15">
                  Return to sign in
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
                <p className="text-xs leading-relaxed text-slate-400">Enter your registered email and we&apos;ll send a secure recovery link.</p>
                <div>
                  <label htmlFor="forgot-email" className={labelCls}>Registered email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <input id="forgot-email" type="email" required value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} className={inputCls} placeholder="you@example.com" />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <button type="button" onClick={() => setShowForgotPassword(false)} className="text-xs text-slate-400 hover:text-white">Back to sign in</button>
                  <button type="submit" className="rounded-xl bg-[#8B5CF6] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#7c3aed]">Send reset link</button>
                </div>
              </form>
            )
          ) : (
            <>
              <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-white/[0.05] p-1 text-xs font-bold">
                <button type="button" onClick={() => setIsLogin(true)} className={`rounded-lg py-2 transition ${isLogin ? 'bg-[#8B5CF6] text-white' : 'text-slate-400 hover:text-white'}`} aria-pressed={isLogin}>Sign in</button>
                <button type="button" onClick={() => setIsLogin(false)} className={`rounded-lg py-2 transition ${!isLogin ? 'bg-[#8B5CF6] text-white' : 'text-slate-400 hover:text-white'}`} aria-pressed={!isLogin}>Register</button>
              </div>
              <button
                type="button"
                onClick={() => void handleGoogleSignIn()}
                className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-white/15 bg-white py-3 text-sm font-bold text-slate-800 transition hover:bg-slate-100 active:scale-[0.99]"
              >
                <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" aria-hidden="true">
                  <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"/>
                  <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.3 1.2-4.2 1.2-3.2 0-6-2.2-7-5.1L1.2 17.2C3.2 21.2 7.2 24 12 24z"/>
                  <path fill="#FBBC05" d="M5 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3L1.2 6.8C.4 8.3 0 10.1 0 12s.4 3.7 1.2 5.2l3.8-2.9z"/>
                  <path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.2 0 3.2 2.8 1.2 6.8L5 9.7c1-2.9 3.8-5 7-5z"/>
                </svg>
                Continue with Google
              </button>
              <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-widest text-slate-500" aria-hidden="true">
                <span className="h-px flex-1 bg-white/10" /> or with email <span className="h-px flex-1 bg-white/10" />
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                {!isLogin && (
                  <>
                    <div>
                      <label htmlFor="auth-name" className={labelCls}>Full name</label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                        <input id="auth-name" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} placeholder="e.g. Aditi Rao" required={!isLogin} autoComplete="name" />
                      </div>
                    </div>
                    <fieldset>
                      <legend className={labelCls}>Account type</legend>
                      <div className="grid grid-cols-3 gap-2">
                        {roleOptions.map((o) => {
                          const Icon = o.icon;
                          const active = role === o.id;
                          return (
                            <button
                              key={o.id}
                              type="button"
                              onClick={() => setRole(o.id)}
                              aria-pressed={active}
                              className={`rounded-xl border p-2.5 text-left transition ${active ? 'border-[#22D3EE] bg-[#22D3EE]/10 text-white' : 'border-white/12 text-slate-300 hover:border-white/30'}`}
                            >
                              <Icon className={`h-4 w-4 ${active ? 'text-[#22D3EE]' : 'text-slate-400'}`} />
                              <span className="mt-1 block text-[11px] font-bold">{o.label}</span>
                              <span className="block text-[9px] text-slate-500">{o.sub}</span>
                            </button>
                          );
                        })}
                      </div>
                      <p className="mt-1.5 text-[10px] text-slate-500">Mentor and administrator accounts are assigned by Youth Forge staff, never at sign-up.</p>
                    </fieldset>
                  </>
                )}
                <div>
                  <label htmlFor="auth-email" className={labelCls}>Email address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <input id="auth-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} placeholder="you@college.edu" required autoComplete="email" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <label htmlFor="auth-password" className={labelCls}>Password</label>
                    {isLogin && (
                      <button type="button" onClick={() => setShowForgotPassword(true)} className="text-[11px] font-semibold text-[#22D3EE] hover:underline">
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`${inputCls} pr-10`}
                      placeholder="At least 8 characters"
                      required
                      autoComplete={isLogin ? 'current-password' : 'new-password'}
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white" aria-label={showPassword ? 'Hide password' : 'Show password'}>
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                {!isLogin && (
                  <div>
                    <label htmlFor="auth-confirm" className={labelCls}>Confirm password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                      <input id="auth-confirm" type={showPassword ? 'text' : 'password'} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className={inputCls} placeholder="Repeat password" required={!isLogin} autoComplete="new-password" />
                    </div>
                  </div>
                )}
                <button type="submit" disabled={isSubmitting} className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#7c3aed] py-3 text-sm font-bold text-white shadow-[0_8px_30px_rgba(139,92,246,0.35)] transition hover:brightness-110 disabled:opacity-50">
                  <span>{isSubmitting ? 'Authenticating…' : isLogin ? 'Sign in' : 'Create account'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </>
          )}
          <div className="mt-5 flex items-center justify-center gap-1.5 border-t border-white/8 pt-4 text-[11px] text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>Passwords handled by Supabase Auth · roles enforced in the database</span>
          </div>
        </div>
      )}
    </div>
  );
};
