export type UserRole = 'student' | 'organizer' | 'admin';

export type OpportunityType = 'hackathon' | 'internship';

export type OpportunityMode = 'online' | 'offline' | 'hybrid';

export type ApplicationType = 'internal' | 'external';

export type CompensationType = 'paid' | 'stipend' | 'prize' | 'unpaid' | 'none';

export type PublicationStatus = 'draft' | 'pending_review' | 'published' | 'closed' | 'archived';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export type VerificationLevel = 'unverified' | 'community_vetted' | 'official_partner';

export type ApplicationStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Shortlisted'
  | 'Selected'
  | 'Rejected'
  | 'Withdrawn';

export type ReportCategory =
  | 'scam_fraud'
  | 'misleading_stipend'
  | 'broken_link'
  | 'inappropriate_content'
  | 'other';

export interface UserAccount {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  createdAt: string;
}

export interface UserProfile {
  id: string; // matches UserAccount.id
  fullName: string;
  avatarUrl?: string;
  college: string;
  degree: string;
  graduationYear: number;
  bio: string;
  skills: string[];
  interests: string[];
  githubUrl?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  resumeReference?: string;
  consentGivenAt?: string;
  updatedAt: string;
}

export interface Organization {
  id: string;
  name: string;
  description: string;
  website: string;
  contactEmail: string;
  organizationType: 'company' | 'college' | 'student_club' | 'community';
  verificationStatus: 'pending' | 'verified' | 'rejected';
  verifiedAt?: string;
  verifiedBy?: string;
  createdBy: string;
  createdAt: string;
  updatedAt?: string;
}

export interface OrganizationMember {
  organizationId: string;
  userId: string;
  membershipRole: 'owner' | 'admin' | 'member';
  createdAt: string;
}

export interface Opportunity {
  id: string;
  slug: string;
  title: string;
  type: OpportunityType;
  description: string;
  organizationId: string;
  organizationName: string;
  organizerVerified: boolean;
  verificationLevel: VerificationLevel;
  lastVerifiedAt?: string;
  verifiedBy?: string;
  verificationNotes?: string;
  sourceUrl?: string; // Official announcement / circular / portal URL
  category: string;
  skills: string[];
  eligibility: string;
  mode: OpportunityMode;
  location: string;
  applicationType: ApplicationType;
  externalApplicationUrl?: string;
  registrationStart?: string;
  registrationDeadline: string; // YYYY-MM-DD
  startDate?: string;
  endDate?: string;
  duration?: string;
  compensationType: CompensationType;
  compensationDetails?: string; // e.g. "₹45,000 / month" or "₹5,00,000 Prize Pool"
  openingsCount?: number;
  problemStatement?: string;
  requirements?: string;
  responsibilities?: string;
  schedule?: string;
  rules?: string;
  teamSize?: string;
  publicationStatus: PublicationStatus;
  approvalStatus: ApprovalStatus;
  featuredStatus: boolean;
  isSample: boolean; // Explicit indicator: true = demo record; false = verified live opportunity
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Application {
  id: string;
  opportunityId: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentCollege: string;
  studentGraduationYear: number;
  studentSkills: string[];
  coverLetter: string;
  resumeReference: string;
  portfolioUrl?: string;
  applicantConsent: boolean; // Explicit DPDP / GDPR consent checkbox record
  answers?: Record<string, string>;
  status: ApplicationStatus;
  submittedAt: string;
  updatedAt: string;
}

export interface SavedOpportunity {
  id: string;
  userId: string;
  opportunityId: string;
  createdAt: string;
}

export interface ReportedListing {
  id: string;
  opportunityId: string;
  opportunityTitle: string;
  reportedByUserId: string;
  reporterEmail: string;
  category: ReportCategory;
  details: string;
  status: 'new' | 'reviewed' | 'resolved' | 'dismissed';
  moderatorNotes?: string;
  resolvedAt?: string;
  createdAt: string;
}

export interface ModerationAuditLog {
  id: string;
  adminId: string;
  adminName: string;
  action:
    | 'approve_opp'
    | 'reject_opp'
    | 'feature_opp'
    | 'unfeature_opp'
    | 'suspend_opp'
    | 'verify_org'
    | 'revoke_org'
    | 'resolve_report';
  targetId: string;
  targetTitle: string;
  targetType: 'opportunity' | 'organization' | 'report';
  notes?: string;
  createdAt: string;
}

export interface DataDeletionRequest {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  reason?: string;
  status: 'pending' | 'processing' | 'completed';
  requestedAt: string;
}

export interface PartnershipInquiry {
  id: string;
  name: string;
  organization: string;
  email: string;
  inquiryType: string;
  message: string;
  status: 'new' | 'reviewed' | 'resolved';
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'reviewed' | 'resolved';
  createdAt: string;
}

export interface ToastNotification {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}
