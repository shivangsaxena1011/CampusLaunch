/** Roles are enforced server-side in public.user_roles — never from client metadata. */
export type UserRole = 'student' | 'organizer' | 'client' | 'mentor' | 'admin';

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
  registrationDeadline?: string; // YYYY-MM-DD (shown only when configured)
  startDate?: string;
  endDate?: string;
  duration?: string;
  compensationType: CompensationType;
  compensationDetails?: string; // e.g. "₹45,000 / month" or "₹5,00,000 Prize Pool"
  openingsCount?: number;
  problemStatement?: string;
  requirements?: string;
  responsibilities?: string;
  mentorshipDetails?: string;
  learningOutcomes?: string;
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
  studentPhone?: string;
  studentCollege: string;
  studentCourse?: string;
  studentYearSemester?: string;
  preferredDomain?: string;
  studentGraduationYear: number;
  studentSkills: string[];
  coverLetter: string;
  resumeReference: string;
  portfolioUrl?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  applicantConsent: boolean; // Explicit consent checkbox record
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
    | 'resolve_report'
    | 'update_project_stage'
    | 'assign_team_member'
    | 'review_submission';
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

export interface StudentProjectInquiry {
  id: string;
  studentId?: string;
  studentName: string;
  studentEmail: string;
  collegeName: string;
  projectDomain: string;
  projectDescription: string;
  preferredTechnology: string;
  academicDeadline: string;
  budgetNote?: string;
  status: 'new' | 'reviewing' | 'mentoring' | 'completed' | 'archived';
  adminNotes?: string;
  createdAt: string;
}

/* ------------------------------------------------------------------ */
/* Project workspace & inquiry types                                  */
/* ------------------------------------------------------------------ */

export const PROJECT_STAGES = [
  'inquiry',
  'requirement_analysis',
  'quotation',
  'agreement',
  'team_assignment',
  'development',
  'review',
  'testing',
  'deployment',
  'handover',
  'on_hold',
  'cancelled',
] as const;
export type ProjectStage = (typeof PROJECT_STAGES)[number];

export interface BusinessInquiry {
  id: string;
  clientName: string;
  businessName: string;
  email: string;
  phone?: string;
  category: string;
  description: string;
  budgetRange?: string;
  timeline?: string;
  referenceUrl?: string;
  technologies: string[];
  status: 'new' | 'reviewed' | 'converted' | 'closed';
  createdAt: string;
}

export interface ClientProject {
  id: string;
  clientUserId?: string | null;
  businessName: string;
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  category: string;
  description: string;
  budgetRange?: string;
  timeline?: string;
  referenceUrl?: string;
  technologies: string[];
  stage: ProjectStage;
  mentorId?: string | null;
  mentorName?: string;
  repositoryUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectMilestone {
  id: string;
  projectId: string;
  title: string;
  description: string;
  dueDate?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'approved';
  sortOrder: number;
}

export type TeamRole = 'frontend' | 'backend' | 'fullstack' | 'design' | 'qa' | 'lead' | 'project_manager' | 'mentor';

export interface ProjectMember {
  projectId: string;
  userId: string;
  memberName?: string;
  teamRole: TeamRole;
  skills: string[];
  joinedAt: string;
}

export interface ProjectTask {
  id: string;
  projectId: string;
  milestoneId?: string | null;
  title: string;
  description: string;
  assigneeId?: string | null;
  assigneeName?: string;
  teamRole?: string;
  status: 'todo' | 'in_progress' | 'in_review' | 'completed';
  dueDate?: string;
  githubUrl?: string;
}

export interface StudentSubmission {
  id: string;
  projectId: string;
  taskId?: string | null;
  studentId: string;
  githubUrl: string;
  demoUrl?: string;
  notes?: string;
  reviewStatus: 'submitted' | 'changes_requested' | 'approved';
  mentorFeedback?: string;
  createdAt: string;
}

export interface Deliverable {
  id: string;
  projectId: string;
  title: string;
  url?: string;
  status: 'pending' | 'delivered' | 'accepted';
  createdAt: string;
}

export interface Agreement {
  id: string;
  projectId: string;
  title: string;
  documentUrl?: string;
  status: 'draft' | 'sent' | 'signed' | 'expired';
  signedAt?: string;
}

export interface Invoice {
  id: string;
  projectId: string;
  amountCents: number;
  currency: string;
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'void';
  dueDate?: string;
  reference?: string;
  /** Payments are recorded manually by an administrator after off-platform
   *  confirmation. The platform never fabricates a payment confirmation. */
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  invoiceId: string;
  amountCents: number;
  method: string;
  reference?: string;
  recordedAt: string;
}

export interface MentorProfile {
  userId: string;
  name?: string;
  expertise: string[];
  bio: string;
  availability?: string;
}

export interface ExperienceRecord {
  id: string;
  userId: string;
  projectId?: string | null;
  title: string;
  organization: string;
  description: string;
  certificateUrl?: string;
  issuedAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  body: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

/** Aggregate workspace payload for client / student-project views. */
export interface EcosystemData {
  businessInquiries: BusinessInquiry[];
  studentProjectInquiries: StudentProjectInquiry[];
  clientProjects: ClientProject[];
  milestones: ProjectMilestone[];
  projectMembers: ProjectMember[];
  projectTasks: ProjectTask[];
  submissions: StudentSubmission[];
  deliverables: Deliverable[];
  agreements: Agreement[];
  invoices: Invoice[];
  paymentRecords: PaymentRecord[];
  mentors: MentorProfile[];
  experienceRecords: ExperienceRecord[];
  notifications: AppNotification[];
}

export const EMPTY_ECOSYSTEM: EcosystemData = {
  businessInquiries: [],
  studentProjectInquiries: [],
  clientProjects: [],
  milestones: [],
  projectMembers: [],
  projectTasks: [],
  submissions: [],
  deliverables: [],
  agreements: [],
  invoices: [],
  paymentRecords: [],
  mentors: [],
  experienceRecords: [],
  notifications: [],
};

export interface ToastNotification {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}
