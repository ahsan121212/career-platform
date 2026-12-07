-- ==============================================================================
-- Career Companion - AI CV Builder Migration
-- Creates public.cvs, public.cv_uploads, RLS policies, updated_at trigger,
-- and private Supabase Storage bucket 'cv-uploads' with owner-only policies.
-- Safe and idempotent: preserves all existing profile and auth tables/data.
-- ==============================================================================

-- 1. Trigger function to maintain updated_at on public.cvs
CREATE OR REPLACE FUNCTION public.handle_cv_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

-- 2. Create public.cvs table
CREATE TABLE IF NOT EXISTS public.cvs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    template TEXT NOT NULL DEFAULT 'modern'
        CHECK (template IN ('modern', 'professional', 'minimal')),
    content JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_cvs_user_id_updated_at
    ON public.cvs(user_id, updated_at DESC);

ALTER TABLE public.cvs ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.cvs FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.cvs TO authenticated;

DROP POLICY IF EXISTS "Users can view own cvs" ON public.cvs;
CREATE POLICY "Users can view own cvs"
    ON public.cvs
    FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own cvs" ON public.cvs;
CREATE POLICY "Users can insert own cvs"
    ON public.cvs
    FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own cvs" ON public.cvs;
CREATE POLICY "Users can update own cvs"
    ON public.cvs
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own cvs" ON public.cvs;
CREATE POLICY "Users can delete own cvs"
    ON public.cvs
    FOR DELETE
    TO authenticated
    USING (auth.uid() = user_id);

DROP TRIGGER IF EXISTS on_cv_updated ON public.cvs;
CREATE TRIGGER on_cv_updated
    BEFORE UPDATE ON public.cvs
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_cv_updated_at();

-- 3. Create public.cv_uploads table
CREATE TABLE IF NOT EXISTS public.cv_uploads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    cv_id UUID REFERENCES public.cvs(id) ON DELETE SET NULL,
    storage_path TEXT NOT NULL,
    original_filename TEXT NOT NULL,
    file_type TEXT NOT NULL CHECK (file_type IN ('pdf', 'docx')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_cv_uploads_user_id_created_at
    ON public.cv_uploads(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_cv_uploads_cv_id
    ON public.cv_uploads(cv_id);

ALTER TABLE public.cv_uploads ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.cv_uploads FROM PUBLIC, anon;
GRANT SELECT, INSERT, DELETE ON TABLE public.cv_uploads TO authenticated;
GRANT UPDATE (cv_id) ON TABLE public.cv_uploads TO authenticated;

DROP POLICY IF EXISTS "Users can view own cv uploads" ON public.cv_uploads;
CREATE POLICY "Users can view own cv uploads"
    ON public.cv_uploads
    FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own cv uploads" ON public.cv_uploads;
CREATE POLICY "Users can insert own cv uploads"
    ON public.cv_uploads
    FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own cv uploads" ON public.cv_uploads;
CREATE POLICY "Users can update own cv uploads"
    ON public.cv_uploads
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own cv uploads" ON public.cv_uploads;
CREATE POLICY "Users can delete own cv uploads"
    ON public.cv_uploads
    FOR DELETE
    TO authenticated
    USING (auth.uid() = user_id);

-- 4. Configure private Supabase Storage bucket for CV uploads (5 MB max, PDF & DOCX)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'cv-uploads',
    'cv-uploads',
    false,
    5242880,
    ARRAY[
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ]
)
ON CONFLICT (id) DO UPDATE
SET
    public = false,
    file_size_limit = 5242880,
    allowed_mime_types = ARRAY[
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];

-- Strictly private storage policies: owner-only access scoped by auth.uid() folder
DROP POLICY IF EXISTS "Users can read own cv uploads" ON storage.objects;
CREATE POLICY "Users can read own cv uploads"
    ON storage.objects
    FOR SELECT
    TO authenticated
    USING (
        bucket_id = 'cv-uploads'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

DROP POLICY IF EXISTS "Users can insert own cv uploads" ON storage.objects;
CREATE POLICY "Users can insert own cv uploads"
    ON storage.objects
    FOR INSERT
    TO authenticated
    WITH CHECK (
        bucket_id = 'cv-uploads'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

DROP POLICY IF EXISTS "Users can update own cv uploads" ON storage.objects;
CREATE POLICY "Users can update own cv uploads"
    ON storage.objects
    FOR UPDATE
    TO authenticated
    USING (
        bucket_id = 'cv-uploads'
        AND (storage.foldername(name))[1] = auth.uid()::text
    )
    WITH CHECK (
        bucket_id = 'cv-uploads'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

DROP POLICY IF EXISTS "Users can delete own cv uploads" ON storage.objects;
CREATE POLICY "Users can delete own cv uploads"
    ON storage.objects
    FOR DELETE
    TO authenticated
    USING (
        bucket_id = 'cv-uploads'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

-- ==============================================================================
-- End of migration
-- ==============================================================================
