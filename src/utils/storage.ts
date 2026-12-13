import { UserProfile, UserRole } from '../types';

/** Where each role lands after sign-in. */
export function roleHome(role: UserRole | null): string {
  switch (role) {
    case 'admin': return '/admin';
    case 'organizer': return '/organizer';
    case 'client': return '/client';
    case 'mentor': return '/projects';
    default: return '/dashboard';
  }
}

/**
 * Date helpers use the real current date. (Previously a hardcoded
 * TODAY_ISO silently expired every listing after a fixed date.)
 * No application data is persisted to LocalStorage anywhere in this
 * codebase — persistence belongs to Supabase under Row-Level Security.
 */

export function generateUuid(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'cl-' + Math.random().toString(36).substring(2, 9) + '-' + Date.now().toString(36);
}

export function slugify(input: string): string {
  const base = (input || 'opportunity')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const suffix = Math.random().toString(36).substring(2, 6);
  return `${base}-${suffix}`;
}

export function formatDateIN(dateString?: string, includeTime = false): string {
  if (!dateString) return 'Not specified';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    const options: Intl.DateTimeFormatOptions = {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    };
    if (includeTime) {
      options.hour = '2-digit';
      options.minute = '2-digit';
      options.hour12 = true;
    }
    return d.toLocaleDateString('en-IN', options);
  } catch {
    return dateString;
  }
}

function startOfToday(): Date {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now;
}

export function isOpportunityExpired(deadlineStr?: string, pubStatus?: string): boolean {
  if (pubStatus === 'closed' || pubStatus === 'archived') return true;
  if (!deadlineStr) return false;
  const deadline = new Date(deadlineStr);
  if (isNaN(deadline.getTime())) return false;
  deadline.setHours(23, 59, 59, 999);
  return deadline < startOfToday();
}

export function getDaysRemaining(deadlineStr?: string): { days: number; text: string; urgent: boolean } | null {
  if (!deadlineStr) return null;
  const deadline = new Date(deadlineStr);
  if (isNaN(deadline.getTime())) return null;
  deadline.setHours(23, 59, 59, 999);

  const diffTime = deadline.getTime() - startOfToday().getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { days: diffDays, text: 'Registration Closed', urgent: false };
  }
  if (diffDays === 0) {
    return { days: 0, text: 'Closing Today!', urgent: true };
  }
  if (diffDays === 1) {
    return { days: 1, text: 'Closing Tomorrow!', urgent: true };
  }
  if (diffDays <= 3) {
    return { days: diffDays, text: `${diffDays} days left`, urgent: true };
  }
  return { days: diffDays, text: `${diffDays} days left`, urgent: false };
}

export function isValidUrl(urlStr?: string): boolean {
  if (!urlStr || urlStr.trim() === '') return true;
  try {
    const u = new URL(urlStr);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidEmail(emailStr?: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailStr || '');
}

export function isValidPhone(phoneStr?: string): boolean {
  const digits = (phoneStr || '').replace(/[^\d]/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

/**
 * Formats confirmed compensation only. Never invents stipends, perks, or certificates.
 */
export function formatInternshipStipend(
  compensationType?: string,
  compensationDetails?: string
): { label: string; confirmed: boolean } {
  if (compensationType === 'unpaid') {
    return { label: compensationDetails?.trim() || 'Unpaid / Academic', confirmed: true };
  }
  if ((compensationType === 'paid' || compensationType === 'stipend') && compensationDetails?.trim()) {
    return { label: compensationDetails.trim(), confirmed: true };
  }
  return { label: 'Stipend not disclosed', confirmed: false };
}

export function calculateProfileCompletion(profile?: UserProfile | null): {
  percentage: number;
  missingFields: string[];
} {
  if (!profile) return { percentage: 0, missingFields: ['Sign in to build profile'] };

  const items: { label: string; passed: boolean }[] = [
    { label: 'Full Name', passed: Boolean(profile.fullName?.trim()) },
    { label: 'College / Institute', passed: Boolean(profile.college?.trim()) },
    { label: 'Degree / Branch', passed: Boolean(profile.degree?.trim()) },
    { label: 'Graduation Year', passed: Boolean(profile.graduationYear && profile.graduationYear >= 2020) },
    { label: 'Bio / Objective', passed: Boolean(profile.bio?.trim() && profile.bio.length >= 10) },
    { label: 'Technical Skills (at least 2)', passed: Array.isArray(profile.skills) && profile.skills.length >= 2 },
    { label: 'Portfolio or GitHub Link', passed: Boolean(profile.githubUrl?.trim() || profile.portfolioUrl?.trim() || profile.linkedinUrl?.trim()) },
    { label: 'Resume Reference', passed: Boolean(profile.resumeReference?.trim()) },
  ];

  const completed = items.filter((i) => i.passed).length;
  const missing = items.filter((i) => !i.passed).map((i) => i.label);
  const percentage = Math.round((completed / items.length) * 100);

  return { percentage, missingFields: missing };
}

export function formatMoney(cents: number, currency = 'INR'): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

/**
 * Only permit http(s) URLs in user-supplied hrefs / redirects to block
 * javascript:, data:, vbscript:, and malformed-URL crashes.
 */
export function safeExternalHref(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function safeHostname(raw?: string | null, fallback = 'external site'): string {
  const safe = safeExternalHref(raw);
  if (!safe) return fallback;
  try {
    return new URL(safe).hostname || fallback;
  } catch {
    return fallback;
  }
}
