import React, { useState } from 'react';
import { Send, CheckCircle2, ShieldCheck, MessageSquare, Briefcase, GraduationCap } from 'lucide-react';
import { ContactMessage } from '../types';
import { SITE_CONFIG } from '../config/branding';

interface ContactPageProps {
  onSubmitMessage: (msg: Omit<ContactMessage, 'id' | 'createdAt' | 'status'>) => Promise<void>;
  notify: (msg: string, type?: 'success' | 'info' | 'error' | 'warning') => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onSubmitMessage, notify }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState(''); // Anti-spam honeypot
  const [lastSubmitTime, setLastSubmitTime] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Anti-spam honeypot check: Bots fill hidden fields; humans do not
    if (honeypot.trim()) {
      notify('Submission rejected by spam filter.', 'error');
      return;
    }

    // Rate-limiting check: Minimum 5 seconds between submissions
    const now = Date.now();
    if (now - lastSubmitTime < 5000) {
      notify('Please wait a few seconds before submitting again.', 'warning');
      return;
    }

    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      notify('Please fill out all fields.', 'error');
      return;
    }

    try {
      await onSubmitMessage({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
    } catch {
      return; // App already surfaced the error
    }

    setLastSubmitTime(now);
    setSubmitted(true);
    notify('Your message has been sent.', 'success');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-200/60">
          Get In Touch
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900">Contact the {SITE_CONFIG.name} Team</h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto">
          Have questions about an internship listing, need support with your student profile, or want to report an issue?
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Contact Info Col */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">Direct Contact</h3>

            <div className="space-y-3 text-xs text-slate-600">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-slate-800">This form</p>
                  <p className="text-slate-500">Messages go directly to the CampusLaunch support team and replies are sent to the email you provide.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-slate-800">Report a listing</p>
                  <p className="text-slate-500">Use the Report option on any opportunity page for scams, misleading stipends or broken links — reports go straight to moderators.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-slate-800">Project support</p>
                  <p className="text-slate-500">Students: use the Build Your Project page to send your domain, preferred tech stack, and timeline faster.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-slate-800">Students</p>
                  <p className="text-slate-500">Account, profile and application help — include the opportunity title in your message.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form Col */}
        <div className="md:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          {submitted ? (
            <div className="p-8 text-center bg-emerald-50 rounded-2xl border border-emerald-200 space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h3 className="text-base font-bold text-emerald-900">Message Delivered!</h3>
              <p className="text-xs text-emerald-700">
                We have received your message and will reply to <strong>{email}</strong>.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setMessage('');
                  setSubject('');
                }}
                className="text-xs font-bold text-emerald-800 underline mt-2 inline-block"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {/* Invisible Honeypot Field */}
              <input
                type="text"
                name="website_url_hp"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                style={{ display: 'none' }}
                tabIndex={-1}
                autoComplete="off"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Your Name *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Sneha Roy"
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Email Address *</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@college.edu"
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Subject *</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Question regarding internship application..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Message *</label>
                <textarea
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we help you? Include opportunity links if relevant..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600 resize-none"
                  required
                />
              </div>

              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-md shadow-blue-500/25 transition-all flex items-center justify-center gap-2"
              >
                <span>Send Message</span>
                <Send className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
