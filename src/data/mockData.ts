import {
  UserAccount,
  UserProfile,
  Organization,
  Opportunity,
  Application,
  SavedOpportunity,
  ReportedListing,
  PartnershipInquiry,
  ContactMessage,
  ModerationAuditLog,
  DataDeletionRequest,
} from '../types';

/**
 * PRODUCTION ZERO-MOCK DATASET
 * 
 * Per platform specification:
 * No fake accounts, fictional opportunities, fabricated student profiles,
 * or invented application histories are seeded.
 * 
 * Initial state is strictly empty. Real data is populated exclusively via
 * Supabase database queries or legitimate authenticated user submissions.
 */

export const INITIAL_ACCOUNTS: UserAccount[] = [];
export const INITIAL_PROFILES: UserProfile[] = [];
export const INITIAL_ORGANIZATIONS: Organization[] = [];
export const INITIAL_OPPORTUNITIES: Opportunity[] = [];
export const INITIAL_APPLICATIONS: Application[] = [];
export const INITIAL_SAVED_OPPORTUNITIES: SavedOpportunity[] = [];
export const INITIAL_REPORTED_LISTINGS: ReportedListing[] = [];
export const INITIAL_PARTNERSHIP_INQUIRIES: PartnershipInquiry[] = [];
export const INITIAL_CONTACT_MESSAGES: ContactMessage[] = [];
export const INITIAL_AUDIT_LOGS: ModerationAuditLog[] = [];
export const INITIAL_DELETION_REQUESTS: DataDeletionRequest[] = [];
