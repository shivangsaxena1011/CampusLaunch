-- Migration: 20261216_campuslaunch_repositioning.sql
-- Purpose: Support optional unconfigured deadlines on internships, structured
--          student application fields, student project mentorship inquiries,
--          and secure private resume storage.

-- 1. Allow registration_deadline to be NULL when no deadline is configured.
ALTER TABLE public.opportunities
  ALTER COLUMN registration_deadline DROP NOT NULL;

-- 2. Student Project Mentorship Inquiries ("Build Your Project With CampusLaunch")
CREATE TABLE IF NOT EXISTS public.student_project_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  student_name TEXT NOT NULL CHECK (char_length(student_name) BETWEEN 2 AND 120),
  student_email TEXT NOT NULL CHECK (char_length(student_email) BETWEEN 3 AND 180),
  college_name TEXT NOT NULL CHECK (char_length(college_name) BETWEEN 2 AND 180),
  project_domain TEXT NOT NULL CHECK (char_length(project_domain) BETWEEN 2 AND 100),
  project_description TEXT NOT NULL CHECK (char_length(project_description) BETWEEN 20 AND 4000),
  preferred_technology TEXT NOT NULL DEFAULT '' CHECK (char_length(preferred_technology) <= 300),
  academic_deadline TEXT NOT NULL DEFAULT '' CHECK (char_length(academic_deadline) <= 80),
  budget_note TEXT NOT NULL DEFAULT '' CHECK (char_length(budget_note) <= 120),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewing', 'mentoring', 'completed', 'archived')),
  admin_notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.student_project_inquiries ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS trg_student_project_inquiries_updated_at ON public.student_project_inquiries;
CREATE TRIGGER trg_student_project_inquiries_updated_at
  BEFORE UPDATE ON public.student_project_inquiries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS idx_student_project_inquiries_created_at
  ON public.student_project_inquiries (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_student_project_inquiries_student_id
  ON public.student_project_inquiries (student_id);

-- Public or signed-in students can submit legitimate mentorship inquiries
DROP POLICY IF EXISTS "student_project_inquiries_insert_any" ON public.student_project_inquiries;
CREATE POLICY "student_project_inquiries_insert_any"
  ON public.student_project_inquiries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    (student_id IS NULL OR student_id = auth.uid())
    AND status = 'new'
  );

-- Students can read their own submitted inquiries; admins can read all
DROP POLICY IF EXISTS "student_project_inquiries_select_owner_or_admin" ON public.student_project_inquiries;
CREATE POLICY "student_project_inquiries_select_owner_or_admin"
  ON public.student_project_inquiries
  FOR SELECT
  TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_admin()
  );

-- Only admins can update inquiry status/notes
DROP POLICY IF EXISTS "student_project_inquiries_update_admin" ON public.student_project_inquiries;
CREATE POLICY "student_project_inquiries_update_admin"
  ON public.student_project_inquiries
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Least-privilege table grants
REVOKE ALL ON TABLE public.student_project_inquiries FROM PUBLIC, anon, authenticated;
GRANT INSERT ON TABLE public.student_project_inquiries TO anon;
GRANT SELECT, INSERT, UPDATE ON TABLE public.student_project_inquiries TO authenticated;

-- 3. Tighten applications insert check so duplicate checks and role checks remain clean
DROP POLICY IF EXISTS "applications_insert_student" ON public.applications;
CREATE POLICY "applications_insert_student"
  ON public.applications
  FOR INSERT
  TO authenticated
  WITH CHECK (
    student_id = auth.uid()
    AND applicant_consent = true
  );

-- 4. Private Storage bucket for student resumes
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'resumes',
  'resumes',
  false,
  5242880,
  ARRAY[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 5242880,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Students can upload resumes only into their own uid folder: resumes/<uid>/<filename>
DROP POLICY IF EXISTS "resumes_insert_own_folder" ON storage.objects;
CREATE POLICY "resumes_insert_own_folder"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'resumes'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Students can view/download their own resumes; admins and organizers with matching opportunity applications can read them
DROP POLICY IF EXISTS "resumes_select_owner_organizer_admin" ON storage.objects;
CREATE POLICY "resumes_select_owner_organizer_admin"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'resumes'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.is_admin()
      OR (
        public.is_organizer()
        AND EXISTS (
          SELECT 1
          FROM public.applications a
          JOIN public.opportunities o ON o.id = a.opportunity_id
          WHERE a.resume_reference = ('storage://resumes/' || name)
            AND o.created_by = auth.uid()
        )
      )
    )
  );

-- Students can delete/replace their own uploaded resume files
DROP POLICY IF EXISTS "resumes_delete_own_folder" ON storage.objects;
CREATE POLICY "resumes_delete_own_folder"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'resumes'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
