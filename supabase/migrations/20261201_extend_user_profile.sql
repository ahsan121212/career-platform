-- ==============================================================================
-- Career Companion - User Profile Extension Migration
-- Extends public.profiles, creates public.profile_educations with RLS,
-- and configures the avatars storage bucket and policies.
-- Safe and idempotent: preserves existing user records and auth triggers.
-- ==============================================================================

-- 1. Extend existing public.profiles table with profile fields
ALTER TABLE public.profiles
    ADD COLUMN IF NOT EXISTS headline TEXT,
    ADD COLUMN IF NOT EXISTS avatar_url TEXT,
    ADD COLUMN IF NOT EXISTS employment_status TEXT,
    ADD COLUMN IF NOT EXISTS experience_level TEXT,
    ADD COLUMN IF NOT EXISTS skills TEXT[] NOT NULL DEFAULT '{}',
    ADD COLUMN IF NOT EXISTS career_interests TEXT[] NOT NULL DEFAULT '{}';

-- Add employment_status check constraint safely if it does not exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'profiles_employment_status_check'
          AND conrelid = 'public.profiles'::regclass
    ) THEN
        ALTER TABLE public.profiles
            ADD CONSTRAINT profiles_employment_status_check
            CHECK (
                employment_status IS NULL
                OR employment_status IN ('Student', 'Fresh Graduate', 'Employed', 'Other')
            );
    END IF;
END
$$;

-- 2. Create separate table for multiple education entries
CREATE TABLE IF NOT EXISTS public.profile_educations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    institution TEXT NOT NULL,
    degree TEXT NOT NULL,
    field_of_study TEXT NOT NULL,
    start_year INTEGER NOT NULL CHECK (start_year >= 1950 AND start_year <= 2100),
    graduation_year INTEGER CHECK (
        graduation_year IS NULL
        OR (graduation_year >= 1950 AND graduation_year <= 2100 AND graduation_year >= start_year)
    ),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_profile_educations_user_id
    ON public.profile_educations(user_id);

-- 3. Enable Row Level Security on profile_educations
ALTER TABLE public.profile_educations ENABLE ROW LEVEL SECURITY;

-- Restrict table permissions
REVOKE ALL ON TABLE public.profile_educations FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.profile_educations TO authenticated;

-- 4. RLS policies for profile_educations (users can only access their own records)
DROP POLICY IF EXISTS "Users can view own educations" ON public.profile_educations;
CREATE POLICY "Users can view own educations"
    ON public.profile_educations
    FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own educations" ON public.profile_educations;
CREATE POLICY "Users can insert own educations"
    ON public.profile_educations
    FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own educations" ON public.profile_educations;
CREATE POLICY "Users can update own educations"
    ON public.profile_educations
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own educations" ON public.profile_educations;
CREATE POLICY "Users can delete own educations"
    ON public.profile_educations
    FOR DELETE
    TO authenticated
    USING (auth.uid() = user_id);

-- 5. Maintain updated_at automatically on profile_educations updates
DROP TRIGGER IF EXISTS on_profile_education_updated ON public.profile_educations;
CREATE TRIGGER on_profile_education_updated
    BEFORE UPDATE ON public.profile_educations
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_profile_updated_at();

-- 6. Configure Supabase Storage bucket for profile pictures (avatars)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'avatars',
    'avatars',
    true,
    2097152,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS policies for avatars bucket (folder-scoped by user_id)
DROP POLICY IF EXISTS "Avatar images are publicly accessible" ON storage.objects;
CREATE POLICY "Avatar images are publicly accessible"
    ON storage.objects
    FOR SELECT
    TO public
    USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "Users can upload own avatar" ON storage.objects;
CREATE POLICY "Users can upload own avatar"
    ON storage.objects
    FOR INSERT
    TO authenticated
    WITH CHECK (
        bucket_id = 'avatars'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

DROP POLICY IF EXISTS "Users can update own avatar" ON storage.objects;
CREATE POLICY "Users can update own avatar"
    ON storage.objects
    FOR UPDATE
    TO authenticated
    USING (
        bucket_id = 'avatars'
        AND (storage.foldername(name))[1] = auth.uid()::text
    )
    WITH CHECK (
        bucket_id = 'avatars'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

DROP POLICY IF EXISTS "Users can delete own avatar" ON storage.objects;
CREATE POLICY "Users can delete own avatar"
    ON storage.objects
    FOR DELETE
    TO authenticated
    USING (
        bucket_id = 'avatars'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

-- ==============================================================================
-- End of migration
-- ==============================================================================
