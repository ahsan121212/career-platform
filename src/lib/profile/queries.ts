import { createClient } from "@/lib/supabase/server";
import type { User } from "@supabase/supabase-js";
import type {
  EducationEntry,
  EmploymentStatus,
  UserProfile,
} from "@/types/profile";
import { isValidEmploymentStatus } from "@/lib/profile/validation";

export interface AuthenticatedProfileResult {
  user: User;
  profile: UserProfile;
  migrationPending: boolean;
}

function isSchemaMissingError(error: { code?: string; message?: string } | null) {
  if (!error) return false;
  const code = error.code || "";
  const msg = (error.message || "").toLowerCase();
  return (
    code === "42703" ||
    code === "42P01" ||
    code === "PGRST204" ||
    code === "PGRST205" ||
    msg.includes("does not exist") ||
    msg.includes("schema cache")
  );
}

/**
 * Loads the authenticated user's complete profile and education entries
 * from Supabase on the server. Returns null if the user is not authenticated.
 */
export async function getAuthenticatedProfile(): Promise<AuthenticatedProfileResult | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  let migrationPending = false;

  const { data: extendedRow, error: extendedError } = await supabase
    .from("profiles")
    .select(
      "id, full_name, email, headline, avatar_url, employment_status, experience_level, skills, career_interests, created_at, updated_at"
    )
    .eq("id", user.id)
    .maybeSingle();

  let baseRow = extendedRow as Record<string, unknown> | null;

  if (extendedError) {
    if (isSchemaMissingError(extendedError)) {
      migrationPending = true;
      const { data: legacyRow } = await supabase
        .from("profiles")
        .select("id, full_name, email, created_at, updated_at")
        .eq("id", user.id)
        .maybeSingle();
      baseRow = legacyRow as Record<string, unknown> | null;
    }
  }

  const { data: eduRows, error: eduError } = await supabase
    .from("profile_educations")
    .select(
      "id, institution, degree, field_of_study, start_year, graduation_year"
    )
    .eq("user_id", user.id)
    .order("start_year", { ascending: false });

  if (eduError && isSchemaMissingError(eduError)) {
    migrationPending = true;
  }

  const rawStatus =
    typeof baseRow?.employment_status === "string"
      ? baseRow.employment_status
      : "";
  const employmentStatus: EmploymentStatus | "" = isValidEmploymentStatus(
    rawStatus
  )
    ? rawStatus
    : "";

  const educations: EducationEntry[] = Array.isArray(eduRows)
    ? eduRows.map((row) => ({
        id: String(row.id),
        institution: String(row.institution ?? ""),
        degree: String(row.degree ?? ""),
        field_of_study: String(row.field_of_study ?? ""),
        start_year: Number(row.start_year),
        graduation_year:
          row.graduation_year !== null && row.graduation_year !== undefined
            ? Number(row.graduation_year)
            : null,
      }))
    : [];

  const profile: UserProfile = {
    id: user.id,
    full_name:
      typeof baseRow?.full_name === "string" && baseRow.full_name.trim()
        ? baseRow.full_name
        : typeof user.user_metadata?.full_name === "string"
          ? user.user_metadata.full_name
          : "",
    email: user.email || (typeof baseRow?.email === "string" ? baseRow.email : ""),
    headline: typeof baseRow?.headline === "string" ? baseRow.headline : "",
    avatar_url:
      typeof baseRow?.avatar_url === "string" && baseRow.avatar_url
        ? baseRow.avatar_url
        : null,
    employment_status: employmentStatus,
    experience_level:
      typeof baseRow?.experience_level === "string"
        ? baseRow.experience_level
        : "",
    skills: Array.isArray(baseRow?.skills)
      ? baseRow.skills.filter((s): s is string => typeof s === "string")
      : [],
    career_interests: Array.isArray(baseRow?.career_interests)
      ? baseRow.career_interests.filter(
          (item): item is string => typeof item === "string"
        )
      : [],
    educations,
    created_at:
      typeof baseRow?.created_at === "string"
        ? baseRow.created_at
        : user.created_at,
    updated_at:
      typeof baseRow?.updated_at === "string" ? baseRow.updated_at : undefined,
  };

  return {
    user,
    profile,
    migrationPending,
  };
}
