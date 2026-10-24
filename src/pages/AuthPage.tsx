import React, { useState } from 'react';
import { Rocket, Mail, Lock, User, GraduationCap, Briefcase, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { UserRole, UserAccount } from '../types';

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
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('student');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      if (!email.trim()) {
        notify('Please enter your email address.', 'error');
        return;
      }
      // Check if matches an existing account
      const found = accounts.find((a) => a.email.toLowerCase() === email.trim().toLowerCase());
      if (found) {
        onLogin(found);
        notify(`Welcome back, ${found.name}!`);
        navigate(found.role === 'organizer' ? '/organizer' : found.role === 'admin' ? '/admin' : '/dashboard');
      } else {
        // Create an ad-hoc session
        const newAcc: UserAccount = {
          id: `user-${Date.now()}`,
          name: email.split('@')[0],
          email: email.trim(),
          role: 'student',
          createdAt: new Date().toISOString(),
        };
        onLogin(newAcc);
        notify(`Signed in as ${newAcc.name}!`);
        navigate('/dashboard');
      }
    } else {
      if (!name.trim() || !email.trim()) {
        notify('Please provide your name and email.', 'error');
        return;
      }
      onSignup(name.trim(), email.trim(), role);
      notify(`Account created! Welcome to CampusLaunch, ${name}.`);
      navigate(role === 'organizer' ? '/organizer' : '/dashboard');
    }
  };

  const handleQuickDemoLogin = (userRole: UserRole) => {
    const acc = accounts.find((a) => a.role === userRole);
    if (acc) {
      onLogin(acc);
      notify(`Signed in as ${acc.name} (${userRole.toUpperCase()})`);
      navigate(userRole === 'organizer' ? '/organizer' : userRole === 'admin' ? '/admin' : '/dashboard');
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 space-y-6">
      {/* Brand Icon Header */}
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-700 to-indigo-600 text-white flex items-center justify-center mx-auto shadow-md shadow-blue-500/25">
          <Rocket className="w-6 h-6 -rotate-45" />
        </div>
        <h1 className="text-2xl font-black text-slate-900">
          {isLogin ? 'Sign in to CampusLaunch' : 'Create Your Account'}
        </h1>
        <p className="text-xs text-slate-500">
          {isLogin
            ? 'Access your student dashboard, track applications, and manage listings'
            : 'Join India’s verified student opportunity network'}
        </p>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
        {/* Toggle Mode Tab */}
        <div className="p-1 bg-slate-100 rounded-xl grid grid-cols-2 text-xs font-bold text-slate-600">
          <button
            type="button"
            onClick={() => setIsLogin(true)}
            className={`py-2 rounded-lg transition-all ${isLogin ? 'bg-white text-slate-900 shadow-xs' : 'hover:text-slate-900'}`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setIsLogin(false)}
            className={`py-2 rounded-lg transition-all ${!isLogin ? 'bg-white text-slate-900 shadow-xs' : 'hover:text-slate-900'}`}
          >
            Register Free
          </button>
        </div>

        {/* Form */}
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
                    placeholder="Aarav Sharma"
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
            <label className="block font-bold text-slate-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-md shadow-blue-500/25 transition-all flex items-center justify-center gap-2"
          >
            <span>{isLogin ? 'Sign In' : 'Create Free Account'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Quick Demo Logins Section */}
        <div className="pt-4 border-t border-slate-100 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 text-center">
            One-Click Instant Test Personas
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => handleQuickDemoLogin('student')}
              className="p-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-xl text-[11px] font-bold text-center border border-emerald-200"
            >
              Student (Aarav)
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemoLogin('organizer')}
              className="p-2 bg-blue-50 hover:bg-blue-100 text-blue-800 rounded-xl text-[11px] font-bold text-center border border-blue-200"
            >
              Organizer (Priya)
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemoLogin('admin')}
              className="p-2 bg-purple-50 hover:bg-purple-100 text-purple-800 rounded-xl text-[11px] font-bold text-center border border-purple-200"
            >
              Admin (Vikram)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
