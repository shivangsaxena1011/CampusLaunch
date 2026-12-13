import { supabase } from './supabase';
import {
  Agreement,
  Application,
  BusinessInquiry,
  ClientProject,
  ContactMessage,
  DataDeletionRequest,
  Deliverable,
  EcosystemData,
  ExperienceRecord,
  Invoice,
  MentorProfile,
  ModerationAuditLog,
  Opportunity,
  Organization,
  PartnershipInquiry,
  PaymentRecord,
  ProjectMember,
  ProjectMilestone,
  ProjectTask,
  ReportedListing,
  SavedOpportunity,
  StudentProjectInquiry,
  StudentSubmission,
  UserProfile,
} from '../types';

/**
 * Single data-access layer. Every read/write goes to Supabase/Postgres
 * under Row-Level Security. If the backend is not configured, functions
 * throw BackendNotConfiguredError and the UI tells the user plainly —
 * there is deliberately no LocalStorage fallback that pretends to work.
 */

export const BACKEND_NOT_CONFIGURED_MSG =
  'The database backend is not configured for this deployment (missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY). Sign-in and submissions are unavailable until it is connected to Supabase.';

export class BackendNotConfiguredError extends Error {
  constructor() {
    super(BACKEND_NOT_CONFIGURED_MSG);
    this.name = 'BackendNotConfiguredError';
  }
}

export function requireDb() {
  if (!supabase) throw new BackendNotConfiguredError();
  return supabase;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v: string) => UUID_RE.test(v || '');

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

async function safe<T>(p: PromiseLike<{ data: T | null; error: unknown }>): Promise<T | null> {
  try {
    const { data, error } = await p;
    if (error) return null;
    return data;
  } catch {
    return null;
  }
}

/* ------------------------------- mappers ------------------------------- */

export function mapOpportunity(r: Row): Opportunity {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    type: r.type,
    description: r.description,
    organizationId: r.organization_id || '',
    organizationName: r.organization_name,
    organizerVerified: Boolean(r.organizer_verified),
    verificationLevel: r.verification_level || 'unverified',
    lastVerifiedAt: r.last_verified_at || undefined,
    verifiedBy: r.verified_by || undefined,
    verificationNotes: r.verification_notes || undefined,
    sourceUrl: r.source_url || undefined,
    category: r.category,
    skills: r.skills || [],
    eligibility: r.eligibility || '',
    mode: r.mode,
    location: r.location || 'Online',
    applicationType: r.application_type,
    externalApplicationUrl: r.external_application_url || undefined,
    registrationStart: r.registration_start || undefined,
    registrationDeadline: r.registration_deadline || undefined,
    startDate: r.start_date || undefined,
    endDate: r.end_date || undefined,
    duration: r.duration || undefined,
    compensationType: r.compensation_type || 'none',
    compensationDetails: r.compensation_details || undefined,
    openingsCount: r.openings_count ?? undefined,
    problemStatement: r.problem_statement || undefined,
    requirements: r.requirements || undefined,
    responsibilities: r.responsibilities || undefined,
    mentorshipDetails: r.mentorship_details || undefined,
    learningOutcomes: r.learning_outcomes || undefined,
    schedule: r.schedule || undefined,
    rules: r.rules || undefined,
    teamSize: r.team_size || undefined,
    publicationStatus: r.publication_status,
    approvalStatus: r.approval_status,
    featuredStatus: Boolean(r.featured_status),
    isSample: Boolean(r.is_sample),
    createdBy: r.created_by,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export function opportunityToRow(o: Opportunity, userId: string): Row {
  return {
    slug: o.slug,
    title: o.title,
    type: o.type,
    description: o.description,
    organization_id: isUuid(o.organizationId) ? o.organizationId : null,
    organization_name: o.organizationName,
    category: o.category,
    skills: o.skills,
    eligibility: o.eligibility,
    mode: o.mode,
    location: o.location,
    application_type: o.applicationType,
    external_application_url: o.applicationType === 'external' ? o.externalApplicationUrl || null : null,
    source_url: o.sourceUrl || null,
    registration_deadline: o.registrationDeadline || null,
    registration_start: o.registrationStart || null,
    start_date: o.startDate || null,
    end_date: o.endDate || null,
    duration: o.duration || null,
    compensation_type: o.compensationType,
    compensation_details: o.compensationDetails || null,
    openings_count: o.openingsCount ?? null,
    problem_statement: o.problemStatement || null,
    requirements: o.requirements || null,
    responsibilities: o.responsibilities || null,
    mentorship_details: o.mentorshipDetails || null,
    learning_outcomes: o.learningOutcomes || null,
    schedule: o.schedule || null,
    rules: o.rules || null,
    team_size: o.teamSize || null,
    created_by: userId,
    updated_at: new Date().toISOString(),
  };
}

export function mapOrganization(r: Row): Organization {
  return {
    id: r.id,
    name: r.name,
    description: r.description || '',
    website: r.website || '',
    contactEmail: r.contact_email,
    organizationType: r.organization_type,
    verificationStatus: r.verification_status,
    verifiedAt: r.verified_at || undefined,
    verifiedBy: r.verified_by || undefined,
    createdBy: r.created_by || '',
    createdAt: r.created_at,
    updatedAt: r.updated_at || undefined,
  };
}

export function mapProfile(r: Row): UserProfile {
  return {
    id: r.id,
    fullName: r.full_name || '',
    avatarUrl: r.avatar_url || undefined,
    college: r.college || '',
    degree: r.degree || '',
    graduationYear: r.graduation_year || 2026,
    bio: r.bio || '',
    skills: r.skills || [],
    interests: r.interests || [],
    githubUrl: r.github_url || undefined,
    linkedinUrl: r.linkedin_url || undefined,
    portfolioUrl: r.portfolio_url || undefined,
    resumeReference: r.resume_reference || undefined,
    consentGivenAt: r.consent_given_at || undefined,
    updatedAt: r.updated_at,
  };
}

export function profileToRow(p: UserProfile): Row {
  return {
    id: p.id,
    full_name: p.fullName,
    avatar_url: p.avatarUrl || null,
    college: p.college,
    degree: p.degree,
    graduation_year: p.graduationYear,
    bio: p.bio,
    skills: p.skills,
    interests: p.interests,
    github_url: p.githubUrl || '',
    linkedin_url: p.linkedinUrl || '',
    portfolio_url: p.portfolioUrl || '',
    resume_reference: p.resumeReference || '',
    consent_given_at: p.consentGivenAt || new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

function mapApplication(r: Row, profile?: Row): Application {
  const ans: Record<string, string> =
    r.answers && typeof r.answers === 'object' ? (r.answers as Record<string, string>) : {};
  const skillsFromAnswers = ans.skills
    ? ans.skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  return {
    id: r.id,
    opportunityId: r.opportunity_id,
    studentId: r.student_id,
    studentName: ans.fullName || profile?.full_name || 'Student',
    studentEmail: ans.email || profile?.email || '',
    studentPhone: ans.phone || undefined,
    studentCollege: ans.college || profile?.college || '',
    studentCourse: ans.course || profile?.degree || undefined,
    studentYearSemester: ans.yearSemester || undefined,
    studentGraduationYear: profile?.graduation_year || 2026,
    preferredDomain: ans.preferredDomain || undefined,
    studentSkills: skillsFromAnswers.length ? skillsFromAnswers : profile?.skills || [],
    githubUrl: ans.githubUrl || profile?.github_url || undefined,
    linkedinUrl: ans.linkedinUrl || profile?.linkedin_url || undefined,
    coverLetter: r.cover_letter,
    resumeReference: r.resume_reference || '',
    portfolioUrl: r.portfolio_url || ans.githubUrl || ans.linkedinUrl || undefined,
    applicantConsent: Boolean(r.applicant_consent),
    answers: ans,
    status: r.status,
    submittedAt: r.submitted_at,
    updatedAt: r.updated_at,
  };
}

/* ------------------------------ core fetch ------------------------------ */

export interface CoreData {
  opportunities: Opportunity[];
  organizations: Organization[];
  applications: Application[];
  savedOpportunities: SavedOpportunity[];
  reportedListings: ReportedListing[];
  partnershipInquiries: PartnershipInquiry[];
  contactMessages: ContactMessage[];
  auditLogs: ModerationAuditLog[];
  deletionRequests: DataDeletionRequest[];
  ownProfile: UserProfile | null;
}

export async function fetchCoreData(userId: string | null): Promise<CoreData> {
  const db = requireDb();
  const [oppRows, orgRows, appRows, savedRows, repRows, partRows, msgRows, auditRows, delRows, profileRows] =
    await Promise.all([
      safe(db.from('opportunities').select('*').order('created_at', { ascending: false })),
      safe(db.from('organizations').select('*').order('created_at', { ascending: false })),
      safe(db.from('applications').select('*').order('submitted_at', { ascending: false })),
      safe(db.from('saved_opportunities').select('*')),
      safe(db.from('reported_listings').select('*').order('created_at', { ascending: false })),
      safe(db.from('partnership_inquiries').select('*').order('created_at', { ascending: false })),
      safe(db.from('contact_messages').select('*').order('created_at', { ascending: false })),
      safe(db.from('moderation_audit_logs').select('*').order('created_at', { ascending: false }).limit(200)),
      safe(db.from('data_deletion_requests').select('*').order('requested_at', { ascending: false })),
      userId
        ? safe(db.from('profiles').select('*').eq('id', userId).maybeSingle())
        : Promise.resolve(null),
    ]);

  // Student display snapshots for applications visible to the caller (RLS-scoped).
  let profileById = new Map<string, Row>();
  const apps = (appRows as Row[]) || [];
  if (apps.length) {
    const ids = Array.from(new Set(apps.map((a) => a.student_id)));
    const profs = await safe(db.from('profiles').select('id,full_name,college,graduation_year,skills').in('id', ids));
    profileById = new Map(((profs as Row[]) || []).map((p) => [p.id, p]));
  }

  return {
    opportunities: ((oppRows as Row[]) || []).map(mapOpportunity),
    organizations: ((orgRows as Row[]) || []).map(mapOrganization),
    applications: apps.map((a) => mapApplication(a, profileById.get(a.student_id))),
    savedOpportunities: ((savedRows as Row[]) || []).map((r) => ({
      id: r.id,
      userId: r.user_id,
      opportunityId: r.opportunity_id,
      createdAt: r.created_at,
    })),
    reportedListings: ((repRows as Row[]) || []).map((r) => ({
      id: r.id,
      opportunityId: r.opportunity_id,
      opportunityTitle: '',
      reportedByUserId: r.reported_by || 'guest',
      reporterEmail: r.reporter_email,
      category: r.category,
      details: r.details,
      status: r.status,
      moderatorNotes: r.moderator_notes || undefined,
      resolvedAt: r.resolved_at || undefined,
      createdAt: r.created_at,
    })),
    partnershipInquiries: ((partRows as Row[]) || []).map((r) => ({
      id: r.id,
      name: r.name,
      organization: r.organization,
      email: r.email,
      inquiryType: r.inquiry_type,
      message: r.message,
      status: r.status,
      createdAt: r.created_at,
    })),
    contactMessages: ((msgRows as Row[]) || []).map((r) => ({
      id: r.id,
      name: r.name,
      email: r.email,
      subject: r.subject,
      message: r.message,
      status: r.status,
      createdAt: r.created_at,
    })),
    auditLogs: ((auditRows as Row[]) || []).map((r) => ({
      id: r.id,
      adminId: r.admin_id,
      adminName: r.metadata?.admin_name || r.admin_id,
      action: r.action,
      targetId: r.target_id,
      targetTitle: r.target_title || r.target_id,
      targetType: r.target_type,
      notes: r.notes || undefined,
      createdAt: r.created_at,
    })),
    deletionRequests: ((delRows as Row[]) || []).map((r) => ({
      id: r.id,
      userId: r.user_id,
      userEmail: r.user_email,
      userName: '',
      reason: r.reason || undefined,
      status: r.status,
      requestedAt: r.requested_at,
    })),
    ownProfile: profileRows ? mapProfile(profileRows as Row) : null,
  };
}

/* ---------------------------- ecosystem fetch ---------------------------- */

export async function fetchEcosystemData(): Promise<EcosystemData> {
  const db = requireDb();
  const [inq, studentInq, proj, miles, members, tasks, subs, dels, agrees, invs, pays, mentors, exps, notifs] =
    await Promise.all([
      safe(db.from('business_inquiries').select('*').order('created_at', { ascending: false })),
      safe(db.from('student_project_inquiries').select('*').order('created_at', { ascending: false })),
      safe(db.from('client_projects').select('*').order('created_at', { ascending: false })),
      safe(db.from('project_milestones').select('*').order('sort_order')),
      safe(db.from('project_members').select('*')),
      safe(db.from('project_tasks').select('*').order('created_at', { ascending: false })),
      safe(db.from('student_submissions').select('*').order('created_at', { ascending: false })),
      safe(db.from('deliverables').select('*').order('created_at', { ascending: false })),
      safe(db.from('agreements').select('*')),
      safe(db.from('invoices').select('*').order('created_at', { ascending: false })),
      safe(db.from('payment_records').select('*').order('recorded_at', { ascending: false })),
      safe(db.from('mentors').select('*')),
      safe(db.from('student_experience').select('*').order('issued_at', { ascending: false })),
      safe(db.from('notifications').select('*').order('created_at', { ascending: false }).limit(100)),
    ]);

  const projects = ((proj as Row[]) || []).map(mapClientProject);
  const memberRows = (members as Row[]) || [];
  const taskRows = (tasks as Row[]) || [];
  const mentorRows = (mentors as Row[]) || [];

  // Resolve display names where RLS permits (self / admin / project-scoped reads).
  const nameIds = Array.from(
    new Set([
      ...memberRows.map((m) => m.user_id),
      ...taskRows.map((t) => t.assignee_id).filter(Boolean),
      ...mentorRows.map((m) => m.user_id),
      ...projects.map((p) => p.mentorId).filter(Boolean) as string[],
    ])
  );
  let names = new Map<string, string>();
  if (nameIds.length) {
    const profs = await safe(db.from('profiles').select('id,full_name').in('id', nameIds));
    names = new Map(((profs as Row[]) || []).map((p) => [p.id, p.full_name]));
  }

  const rawBusinessInqs = ((inq as Row[]) || []).map(mapBusinessInquiry);
  const directStudentInqs = ((studentInq as Row[]) || []).map(mapStudentProjectInquiry);
  const fallbackStudentInqs: StudentProjectInquiry[] = rawBusinessInqs
    .filter((b) => b.category.startsWith('Student Project:'))
    .map((b) => ({
      id: b.id,
      studentName: b.clientName,
      studentEmail: b.email,
      collegeName: b.businessName,
      projectDomain: b.category.replace('Student Project:', '').trim(),
      projectDescription: b.description,
      preferredTechnology: (b.technologies || []).join(', '),
      academicDeadline: b.timeline || '',
      budgetNote: b.budgetRange || '',
      status: b.status === 'converted' ? 'mentoring' : 'new',
      createdAt: b.createdAt,
    }));

  return {
    businessInquiries: rawBusinessInqs.filter((b) => !b.category.startsWith('Student Project:')),
    studentProjectInquiries: directStudentInqs.length ? directStudentInqs : fallbackStudentInqs,
    clientProjects: projects.map((p) => ({ ...p, mentorName: p.mentorId ? names.get(p.mentorId) : undefined })),
    milestones: ((miles as Row[]) || []).map((r): ProjectMilestone => ({
      id: r.id,
      projectId: r.project_id,
      title: r.title,
      description: r.description || '',
      dueDate: r.due_date || undefined,
      status: r.status,
      sortOrder: r.sort_order ?? 0,
    })),
    projectMembers: memberRows.map((r): ProjectMember => ({
      projectId: r.project_id,
      userId: r.user_id,
      memberName: names.get(r.user_id),
      teamRole: r.team_role,
      skills: r.skills || [],
      joinedAt: r.joined_at,
    })),
    projectTasks: taskRows.map((r): ProjectTask => ({
      id: r.id,
      projectId: r.project_id,
      milestoneId: r.milestone_id || null,
      title: r.title,
      description: r.description || '',
      assigneeId: r.assignee_id || null,
      assigneeName: r.assignee_id ? names.get(r.assignee_id) : undefined,
      teamRole: r.team_role || undefined,
      status: r.status,
      dueDate: r.due_date || undefined,
      githubUrl: r.github_url || undefined,
    })),
    submissions: ((subs as Row[]) || []).map((r): StudentSubmission => ({
      id: r.id,
      projectId: r.project_id,
      taskId: r.task_id || null,
      studentId: r.student_id,
      githubUrl: r.github_url,
      demoUrl: r.demo_url || undefined,
      notes: r.notes || undefined,
      reviewStatus: r.review_status,
      mentorFeedback: r.mentor_feedback || undefined,
      createdAt: r.created_at,
    })),
    deliverables: ((dels as Row[]) || []).map((r): Deliverable => ({
      id: r.id,
      projectId: r.project_id,
      title: r.title,
      url: r.url || undefined,
      status: r.status,
      createdAt: r.created_at,
    })),
    agreements: ((agrees as Row[]) || []).map((r): Agreement => ({
      id: r.id,
      projectId: r.project_id,
      title: r.title,
      documentUrl: r.document_url || undefined,
      status: r.status,
      signedAt: r.signed_at || undefined,
    })),
    invoices: ((invs as Row[]) || []).map((r): Invoice => ({
      id: r.id,
      projectId: r.project_id,
      amountCents: r.amount_cents,
      currency: r.currency || 'INR',
      status: r.status,
      dueDate: r.due_date || undefined,
      reference: r.reference || undefined,
      createdAt: r.created_at,
    })),
    paymentRecords: ((pays as Row[]) || []).map((r): PaymentRecord => ({
      id: r.id,
      invoiceId: r.invoice_id,
      amountCents: r.amount_cents,
      method: r.method,
      reference: r.reference || undefined,
      recordedAt: r.recorded_at,
    })),
    mentors: mentorRows.map((r): MentorProfile => ({
      userId: r.user_id,
      name: names.get(r.user_id),
      expertise: r.expertise || [],
      bio: r.bio || '',
      availability: r.availability || undefined,
    })),
    experienceRecords: ((exps as Row[]) || []).map((r): ExperienceRecord => ({
      id: r.id,
      userId: r.user_id,
      projectId: r.project_id || null,
      title: r.title,
      organization: r.organization || '',
      description: r.description || '',
      certificateUrl: r.certificate_url || undefined,
      issuedAt: r.issued_at,
    })),
    notifications: ((notifs as Row[]) || []).map((r) => ({
      id: r.id,
      userId: r.user_id,
      title: r.title,
      body: r.body || '',
      link: r.link || undefined,
      isRead: Boolean(r.is_read),
      createdAt: r.created_at,
    })),
  };
}

export function mapBusinessInquiry(r: Row): BusinessInquiry {
  return {
    id: r.id,
    clientName: r.client_name,
    businessName: r.business_name,
    email: r.email,
    phone: r.phone || undefined,
    category: r.category,
    description: r.description,
    budgetRange: r.budget_range || undefined,
    timeline: r.timeline || undefined,
    referenceUrl: r.reference_url || undefined,
    technologies: r.technologies || [],
    status: r.status,
    createdAt: r.created_at,
  };
}

export function mapClientProject(r: Row): ClientProject {
  return {
    id: r.id,
    clientUserId: r.client_user_id || null,
    businessName: r.business_name,
    contactName: r.contact_name,
    contactEmail: r.contact_email,
    contactPhone: r.contact_phone || undefined,
    category: r.category,
    description: r.description,
    budgetRange: r.budget_range || undefined,
    timeline: r.timeline || undefined,
    referenceUrl: r.reference_url || undefined,
    technologies: r.technologies || [],
    stage: r.stage,
    mentorId: r.mentor_id || null,
    repositoryUrl: r.repository_url || undefined,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

/* ------------------------------- mutations ------------------------------- */

async function must<T>(p: PromiseLike<{ data: T | null; error: { message: string } | null }>, what: string): Promise<T> {
  const { data, error } = await p;
  if (error) throw new Error(`${what}: ${error.message}`);
  if (data === null) throw new Error(`${what}: no row returned (check permissions)`);
  return data;
}

export async function saveOpportunity(opp: Opportunity, userId: string): Promise<Opportunity> {
  const db = requireDb();
  const row = opportunityToRow(opp, userId);
  if (isUuid(opp.id)) {
    const existing = await safe(db.from('opportunities').select('id').eq('id', opp.id).maybeSingle());
    if (existing) {
      const updated = await must(
        db.from('opportunities').update(row).eq('id', opp.id).select('*').single(),
        'Update opportunity'
      );
      return mapOpportunity(updated as unknown as Row);
    }
  }
  const inserted = await must(db.from('opportunities').insert(row).select('*').single(), 'Create opportunity');
  return mapOpportunity(inserted as unknown as Row);
}

export async function deleteOpportunity(id: string) {
  const db = requireDb();
  const { error } = await db.from('opportunities').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function patchOpportunity(id: string, fields: Row) {
  const db = requireDb();
  return must(
    db.from('opportunities').update({ ...fields, updated_at: new Date().toISOString() }).eq('id', id).select('*').single(),
    'Update opportunity'
  );
}

export async function toggleSaved(userId: string, opportunityId: string, currentlySaved: boolean) {
  const db = requireDb();
  if (currentlySaved) {
    const { error } = await db.from('saved_opportunities').delete().eq('user_id', userId).eq('opportunity_id', opportunityId);
    if (error) throw new Error(error.message);
  } else {
    const saved = await must(
      db.from('saved_opportunities').insert({ user_id: userId, opportunity_id: opportunityId }).select('*').single(),
      'Save opportunity'
    );
    return saved as unknown as Row;
  }
}

export async function submitApplication(data: {
  opportunityId: string;
  studentId: string;
  coverLetter: string;
  resumeReference: string;
  portfolioUrl?: string;
  answers?: Record<string, string>;
  consent: boolean;
}): Promise<Row> {
  const db = requireDb();
  return must(
    db
      .from('applications')
      .insert({
        opportunity_id: data.opportunityId,
        student_id: data.studentId,
        cover_letter: data.coverLetter,
        resume_reference: data.resumeReference,
        portfolio_url: data.portfolioUrl || '',
        answers: data.answers || {},
        applicant_consent: data.consent,
      })
      .select('*')
      .single(),
    'Submit application'
  );
}

const MAX_RESUME_BYTES = 5 * 1024 * 1024;
const ALLOWED_RESUME_EXTS = ['pdf', 'doc', 'docx'];

export async function uploadResumeFile(userId: string, file: File): Promise<string> {
  const db = requireDb();
  if (file.size > MAX_RESUME_BYTES) {
    throw new Error('Resume file size must be 5 MB or smaller.');
  }
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  if (!ALLOWED_RESUME_EXTS.includes(ext)) {
    throw new Error('Only PDF, DOC, or DOCX resume files are accepted.');
  }
  const safeBase = file.name
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .slice(0, 48) || 'resume';
  const path = `${userId}/${Date.now()}-${safeBase}.${ext}`;

  const { error } = await db.storage.from('resumes').upload(path, file, {
    upsert: false,
    contentType: file.type || undefined,
  });
  if (error) {
    throw new Error(
      error.message.includes('Bucket not found')
        ? 'Resume file storage bucket is not provisioned yet. Please paste a secure Google Drive, Dropbox, or portfolio resume link below.'
        : `Resume upload failed: ${error.message}`
    );
  }
  return `storage://resumes/${path}`;
}

export async function resolveResumeUrl(ref: string): Promise<string | undefined> {
  if (!ref) return undefined;
  if (!ref.startsWith('storage://resumes/')) {
    return /^https?:\/\//i.test(ref) ? ref : undefined;
  }
  if (!supabase) return undefined;
  const objectPath = ref.slice('storage://resumes/'.length);
  const { data, error } = await supabase.storage.from('resumes').createSignedUrl(objectPath, 300);
  if (error || !data?.signedUrl) return undefined;
  return data.signedUrl;
}

export async function patchApplicationStatus(id: string, status: string) {
  const db = requireDb();
  const { error } = await db
    .from('applications')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function upsertProfile(p: UserProfile): Promise<UserProfile> {
  const db = requireDb();
  const row = await must(db.from('profiles').upsert(profileToRow(p)).select('*').single(), 'Update profile');
  return mapProfile(row as unknown as Row);
}

export async function submitReport(data: {
  opportunityId: string;
  reportedBy?: string | null;
  email: string;
  category: string;
  details: string;
}) {
  const db = requireDb();
  const { error } = await db.from('reported_listings').insert({
    opportunity_id: data.opportunityId,
    reported_by: data.reportedBy || null,
    reporter_email: data.email,
    category: data.category,
    details: data.details,
  });
  if (error) throw new Error(error.message);
}

export async function resolveReportRow(id: string, status: string, notes?: string, adminId?: string) {
  const db = requireDb();
  const { error } = await db
    .from('reported_listings')
    .update({ status, moderator_notes: notes || '', resolved_by: adminId || null, resolved_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function setOrganizationVerified(id: string, verified: boolean, adminId: string) {
  const db = requireDb();
  const { error } = await db
    .from('organizations')
    .update({
      verification_status: verified ? 'verified' : 'pending',
      verified_at: verified ? new Date().toISOString() : null,
      verified_by: verified ? adminId : null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function insertContactMessage(data: { name: string; email: string; subject: string; message: string }) {
  const db = requireDb();
  const { error } = await db.from('contact_messages').insert(data);
  if (error) throw new Error(error.message);
}

export async function insertPartnershipInquiry(data: {
  name: string;
  organization: string;
  email: string;
  inquiryType: string;
  message: string;
}) {
  const db = requireDb();
  const { error } = await db.from('partnership_inquiries').insert({
    name: data.name,
    organization: data.organization,
    email: data.email,
    inquiry_type: data.inquiryType,
    message: data.message,
  });
  if (error) throw new Error(error.message);
}

export async function insertBusinessInquiry(data: Omit<BusinessInquiry, 'id' | 'status' | 'createdAt'>): Promise<Row> {
  const db = requireDb();
  return must(
    db
      .from('business_inquiries')
      .insert({
        client_name: data.clientName,
        business_name: data.businessName,
        email: data.email,
        phone: data.phone || '',
        category: data.category,
        description: data.description,
        budget_range: data.budgetRange || '',
        timeline: data.timeline || '',
        reference_url: data.referenceUrl || '',
        technologies: data.technologies,
      })
      .select('*')
      .single(),
    'Submit project inquiry'
  );
}

export function mapStudentProjectInquiry(r: Row): StudentProjectInquiry {
  return {
    id: r.id,
    studentId: r.student_id || undefined,
    studentName: r.student_name,
    studentEmail: r.student_email,
    collegeName: r.college_name,
    projectDomain: r.project_domain,
    projectDescription: r.project_description,
    preferredTechnology: r.preferred_technology || '',
    academicDeadline: r.academic_deadline || '',
    budgetNote: r.budget_note || undefined,
    status: r.status || 'new',
    adminNotes: r.admin_notes || undefined,
    createdAt: r.created_at,
  };
}

export async function insertStudentProjectInquiry(data: {
  studentId?: string | null;
  studentName: string;
  studentEmail: string;
  collegeName: string;
  projectDomain: string;
  projectDescription: string;
  preferredTechnology?: string;
  academicDeadline?: string;
  budgetNote?: string;
}): Promise<StudentProjectInquiry> {
  const db = requireDb();
  const payload = {
    student_id: data.studentId || null,
    student_name: data.studentName,
    student_email: data.studentEmail,
    college_name: data.collegeName,
    project_domain: data.projectDomain,
    project_description: data.projectDescription,
    preferred_technology: data.preferredTechnology || '',
    academic_deadline: data.academicDeadline || '',
    budget_note: data.budgetNote || '',
  };

  const { data: inserted, error } = await db
    .from('student_project_inquiries')
    .insert(payload)
    .select('*')
    .single();

  if (!error && inserted) {
    return mapStudentProjectInquiry(inserted as unknown as Row);
  }

  // Fallback to existing business_inquiries table if migration 20261216 has not been applied yet
  const techList = (data.preferredTechnology || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
  const { error: fbErr } = await db.from('business_inquiries').insert({
    client_name: data.studentName,
    business_name: data.collegeName,
    email: data.studentEmail,
    phone: '',
    category: `Student Project: ${data.projectDomain}`,
    description: data.projectDescription,
    budget_range: data.budgetNote || '',
    timeline: data.academicDeadline || '',
    reference_url: '',
    technologies: techList,
  });
  if (fbErr) throw new Error(error?.message || fbErr.message);

  return {
    id: `inq-${Date.now()}`,
    studentId: data.studentId || undefined,
    studentName: data.studentName,
    studentEmail: data.studentEmail,
    collegeName: data.collegeName,
    projectDomain: data.projectDomain,
    projectDescription: data.projectDescription,
    preferredTechnology: data.preferredTechnology || '',
    academicDeadline: data.academicDeadline || '',
    budgetNote: data.budgetNote || undefined,
    status: 'new',
    createdAt: new Date().toISOString(),
  };
}

export async function updateStudentProjectInquiryStatus(
  id: string,
  status: StudentProjectInquiry['status'],
  adminNotes?: string
) {
  const db = requireDb();
  const { error } = await db
    .from('student_project_inquiries')
    .update({ status, admin_notes: adminNotes || '', updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function requestDataDeletion(userId: string, email: string, reason: string) {
  const db = requireDb();
  const { error } = await db.from('data_deletion_requests').insert({ user_id: userId, user_email: email, reason });
  if (error) throw new Error(error.message);
}

export async function setDeletionStatus(id: string, status: string) {
  const db = requireDb();
  const { error } = await db
    .from('data_deletion_requests')
    .update({ status, completed_at: status === 'completed' ? new Date().toISOString() : null })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function insertAudit(entry: {
  adminId: string;
  adminName: string;
  action: string;
  targetId: string;
  targetTitle: string;
  targetType: string;
  notes?: string;
}) {
  if (!supabase || !isUuid(entry.adminId) || !isUuid(entry.targetId)) return;
  try {
    await supabase.from('moderation_audit_logs').insert({
      admin_id: entry.adminId,
      action: entry.action,
      target_id: entry.targetId,
      target_type: entry.targetType,
      target_title: entry.targetTitle,
      notes: entry.notes || null,
      metadata: { admin_name: entry.adminName },
    });
  } catch {
    /* audit logging must never break the primary admin action */
  }
}

export async function setProjectStage(id: string, stage: string) {
  const db = requireDb();
  const { error } = await db.from('client_projects').update({ stage, updated_at: new Date().toISOString() }).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function convertInquiryToProject(inquiry: BusinessInquiry): Promise<Row> {
  const db = requireDb();
  const project = await must(
    db
      .from('client_projects')
      .insert({
        business_name: inquiry.businessName,
        contact_name: inquiry.clientName,
        contact_email: inquiry.email,
        contact_phone: inquiry.phone || '',
        category: inquiry.category,
        description: inquiry.description,
        budget_range: inquiry.budgetRange || '',
        timeline: inquiry.timeline || '',
        reference_url: inquiry.referenceUrl || '',
        technologies: inquiry.technologies,
        stage: 'inquiry',
      })
      .select('*')
      .single(),
    'Create client project'
  );
  await db.from('business_inquiries').update({ status: 'converted' }).eq('id', inquiry.id);
  return project as unknown as Row;
}

export async function patchTaskStatus(taskId: string, status: string, githubUrl?: string) {
  const db = requireDb();
  const fields: Row = { status, updated_at: new Date().toISOString() };
  if (githubUrl) fields.github_url = githubUrl;
  const { error } = await db.from('project_tasks').update(fields).eq('id', taskId);
  if (error) throw new Error(error.message);
}

export async function addSubmission(data: {
  projectId: string;
  taskId?: string | null;
  studentId: string;
  githubUrl: string;
  demoUrl?: string;
  notes?: string;
}) {
  const db = requireDb();
  return must(
    db
      .from('student_submissions')
      .insert({
        project_id: data.projectId,
        task_id: data.taskId || null,
        student_id: data.studentId,
        github_url: data.githubUrl,
        demo_url: data.demoUrl || '',
        notes: data.notes || '',
      })
      .select('*')
      .single(),
    'Submit work'
  );
}

export async function reviewSubmission(id: string, status: string, feedback: string, reviewerId: string) {
  const db = requireDb();
  const { error } = await db
    .from('student_submissions')
    .update({ review_status: status, mentor_feedback: feedback, reviewed_by: reviewerId, reviewed_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function markNotificationRead(id: string) {
  const db = requireDb();
  const { error } = await db.from('notifications').update({ is_read: true }).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function createProjectMilestone(data: { projectId: string; title: string; dueDate?: string }) {
  const db = requireDb();
  return must(
    db.from('project_milestones').insert({ project_id: data.projectId, title: data.title, due_date: data.dueDate || null }).select('*').single(),
    'Create milestone'
  );
}

export async function addProjectMember(data: { projectId: string; userId: string; teamRole: string; skills: string[] }) {
  const db = requireDb();
  const { error } = await db.from('project_members').insert({
    project_id: data.projectId,
    user_id: data.userId,
    team_role: data.teamRole,
    skills: data.skills,
  });
  if (error) throw new Error(error.message);
}

export async function createProjectTask(data: {
  projectId: string;
  title: string;
  description?: string;
  assigneeId?: string | null;
  teamRole?: string;
  dueDate?: string;
}) {
  const db = requireDb();
  return must(
    db
      .from('project_tasks')
      .insert({
        project_id: data.projectId,
        title: data.title,
        description: data.description || '',
        assignee_id: data.assigneeId || null,
        team_role: data.teamRole || '',
        due_date: data.dueDate || null,
      })
      .select('*')
      .single(),
    'Create task'
  );
}
