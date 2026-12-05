-- Allow a job to send applicants to an external link instead of the on-site form.
ALTER TABLE public.jobs
  ADD COLUMN IF NOT EXISTS apply_method TEXT NOT NULL DEFAULT 'form',
  ADD COLUMN IF NOT EXISTS apply_url TEXT;

ALTER TABLE public.jobs DROP CONSTRAINT IF EXISTS jobs_apply_method_check;
ALTER TABLE public.jobs
  ADD CONSTRAINT jobs_apply_method_check CHECK (
    apply_method = 'form'
    OR (apply_method = 'link' AND apply_url ~* '^https?://')
  );
