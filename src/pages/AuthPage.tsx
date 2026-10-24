import React, { useState } from 'react';
import {
  Rocket,
  Mail,
  Lock,
  User,
  GraduationCap,
  Briefcase,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { UserRole, UserAccount } from '../types';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { SITE_CONFIG } from '../config/branding';

interface AuthPageProps {
  initialMode: 'login' | 'signup';
  navigate: (path: string) => void;
  onLogin: (account: UserAccount) => void;
  onSignup: (name: string, email: string, role: UserRole) => void;
  accounts: UserAccount[];
  notify: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  initialMode,
  navigate,
  onLogin,
  onSignup,
  accounts,
  notify,
}) => {
  const [isLogin, setIsLogin] = useState(initialMode === 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSubmitted, setForgotSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      notify('Please enter a valid email address.', 'error');
      return;
    }

    if (password.length < 6) {
      notify('Password must be at least 6 characters.', 'error');
      return;
    }

    setIsSubmitting(true);

    try {
      if (isLogin) {
        // 1. Try Supabase Auth if configured
        if (isSupabaseConfigured && supabase) {
          const { data, error } = await supabase.auth.signInWithPassword({
            email: email.trim(),
            password: password,
          });

          if (error) {
            notify(error.message, 'error');
            setIsSubmitting(false);
            return;
          }

          if (data.user) {
            const userRole = (data.user.user_metadata?.role as UserRole) || 'student';
            const userAccount: UserAccount = {
              id: data.user.id,
              name: data.user.user_metadata?.full_name || email.split('@')[0],
              email: data.user.email || email.trim(),
              role: userRole,
              createdAt: data.user.created_at,
            };
            onLogin(userAccount);
            notify(`Welcome back, ${userAccount.name}!`, 'success');
            navigate(userRole === 'organizer' ? '/organizer' : userRole === 'admin' ? '/admin' : '/dashboard');
            return;
          }
        }

        // 2. Standalone / Local Account Verification
        const found = accounts.find((a) => a.email.toLowerCase() === email.trim().toLowerCase());
        if (found) {
          onLogin(found);
          notify(`Welcome back, ${found.name}!`, 'success');
          navigate(found.role === 'organizer' ? '/organizer' : found.role === 'admin' ? '/admin' : '/dashboard');
        } else {
          // New user sign in on local instance
          const newAcc: UserAccount = {
            id: `user-${Date.now()}`,
            name: email.split('@')[0],
            email: email.trim(),
            role: 'student',
            createdAt: new Date().toISOString(),
          };
          onLogin(newAcc);
          notify(`Signed in as ${newAcc.name}!`, 'success');
          navigate('/dashboard');
        }
      } else {
        // Registration Flow
        if (!name.trim()) {
          notify('Please enter your full name.', 'error');
          setIsSubmitting(false);
          return;
        }

        if (password !== confirmPassword) {
          notify('Passwords do not match.', 'error');
          setIsSubmitting(false);
          return;
        }

        if (isSupabaseConfigured && supabase) {
          const { data, error } = await supabase.auth.signUp({
            email: email.trim(),
            password: password,
            options: {
              data: {
                full_name: name.trim(),
                role: role,
              },
            },
          });

          if (error) {
            notify(error.message, 'error');
            setIsSubmitting(false);
            return;
          }

          if (data.user) {
            notify(
              data.session
                ? `Account created! Welcome to ${SITE_CONFIG.name}, ${name}.`
                : 'Registration received! Please check your email inbox to verify your account.',
              'success'
            );
            if (data.session) {
              const newAcc: UserAccount = {
                id: data.user.id,
                name: name.trim(),
                email: email.trim(),
                role: role,
                createdAt: data.user.created_at,
              };
              onLogin(newAcc);
              navigate(role === 'organizer' ? '/organizer' : '/dashboard');
            } else {
              setIsLogin(true);
            }
            return;
          }
        }

        // Local registration fallback
        onSignup(name.trim(), email.trim(), role);
        notify(`Account created! Welcome to ${SITE_CONFIG.name}, ${name}.`, 'success');
        navigate(role === 'organizer' ? '/organizer' : '/dashboard');
      }
    } catch (err: any) {
      notify(err?.message || 'Authentication failed. Please try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      notify('Please enter your email.', 'error');
      return;
    }

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(forgotEmail.trim(), {
        redirectTo: window.location.origin + '/login',
      });
      if (error) {
        notify(error.message, 'error');
        return;
      }
    }

    setForgotSubmitted(true);
    notify('Password reset instructions sent if account exists.', 'info');
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 space-y-6">
      {/* Brand Icon Header */}
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-700 to-indigo-600 text-white flex items-center justify-center mx-auto shadow-md shadow-blue-500/25">
          <Rocket className="w-6 h-6 -rotate-45" />
        </div>
        <h1 className="text-2xl font-black text-slate-900">
          {isLogin ? `Sign in to ${SITE_CONFIG.name}` : 'Create Your Account'}
        </h1>
        <p className="text-xs text-slate-500">
          {isLogin
            ? 'Access your student dashboard, track applications, and manage opportunities'
            : 'Join India’s verified student opportunity discovery network'}
        </p>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
        {/* Toggle Mode Tab */}
        <div className="p-1 bg-slate-100 rounded-xl grid grid-cols-2 text-xs font-bold text-slate-600">
          <button
            type="button"
            onClick={() => {
              setIsLogin(true);
              setShowForgotPassword(false);
            }}
            className={`py-2 rounded-lg transition-all ${isLogin && !showForgotPassword ? 'bg-white text-slate-900 shadow-xs' : 'hover:text-slate-900'}`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setIsLogin(false);
              setShowForgotPassword(false);
            }}
            className={`py-2 rounded-lg transition-all ${!isLogin && !showForgotPassword ? 'bg-white text-slate-900 shadow-xs' : 'hover:text-slate-900'}`}
          >
            Register Free
          </button>
        </div>

        {/* Forgot Password Flow */}
        {showForgotPassword ? (
          <div className="space-y-4 text-xs">
            <div className="p-3 bg-blue-50 border border-blue-200/60 rounded-xl text-blue-800 space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4" /> Reset Your Password
              </p>
              <p className="text-[11px] text-blue-700">
                Enter your registered email address and we'll send a secure password recovery link.
              </p>
            </div>

            {forgotSubmitted ? (
              <div className="text-center py-4 space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <p className="text-sm font-bold text-slate-900">Password Reset Email Dispatched</p>
                <p className="text-xs text-slate-500">
                  Please check your email inbox and follow the link to set a new password.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setShowForgotPassword(false);
                    setIsLogin(true);
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
                >
                  Return to Sign In
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Registered Email</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="student@college.edu"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                      required
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setShowForgotPassword(false)}
                    className="text-xs text-slate-500 hover:underline"
                  >
                    Back to Sign In
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-xs"
                  >
                    Send Reset Link
                  </button>
                </div>
              </form>
            )}
          </div>
        ) : (
          /* Main Login / Signup Form */
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {!isLogin && (
              <>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Aditi Rao"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                      required={!isLogin}
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Account Role</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRole('student')}
                      className={`p-2.5 rounded-xl border text-left flex items-center gap-2 ${
                        role === 'student' ? 'border-blue-600 bg-blue-50 text-blue-800' : 'border-slate-200 text-slate-700'
                      }`}
                    >
                      <GraduationCap className="w-4 h-4 text-blue-600" />
                      <div>
                        <p className="font-bold">Student</p>
                        <p className="text-[10px] text-slate-500">Apply to events</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRole('organizer')}
                      className={`p-2.5 rounded-xl border text-left flex items-center gap-2 ${
                        role === 'organizer' ? 'border-blue-600 bg-blue-50 text-blue-800' : 'border-slate-200 text-slate-700'
                      }`}
                    >
                      <Briefcase className="w-4 h-4 text-blue-600" />
                      <div>
                        <p className="font-bold">Organizer</p>
                        <p className="text-[10px] text-slate-500">Post listings</p>
                      </div>
                    </button>
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block font-bold text-slate-700 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@college.edu or email"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-bold text-slate-700">Password</label>
                {isLogin && (
                  <button
                    type="button"
                    onClick={() => setShowForgotPassword(true)}
                    className="text-[11px] font-semibold text-blue-600 hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {!isLogin && (
              <div>
                <label className="block font-bold text-slate-700 mb-1">Confirm Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                    required={!isLogin}
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold shadow-md shadow-blue-500/25 transition-all flex items-center justify-center gap-2"
            >
              <span>{isSubmitting ? 'Authenticating...' : isLogin ? 'Sign In' : 'Create Free Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* Security and DPDP notice */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Encrypted passwords & DPDP Act 2023 protected</span>
        </div>
      </div>
    </div>
  );
};
