import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAuthenticatedProfile } from "@/lib/profile/queries";
import { validateProfileInput } from "@/lib/profile/validation";

export async function GET() {
  try {
    const result = await getAuthenticatedProfile();
    if (!result) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    return NextResponse.json({
      profile: result.profile,
      migrationPending: result.migrationPending,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to load profile at this time." },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "You must be signed in to update your profile." },
        { status: 401 }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const validation = validateProfileInput(body);
    if (!validation.valid || !validation.data) {
      return NextResponse.json(
        {
          error:
            validation.errors.general ||
            "Please fix the validation errors before saving.",
          fieldErrors: validation.errors,
        },
        { status: 400 }
      );
    }

    const payload = validation.data;

    // 1. Update or insert row in public.profiles (email remains sourced from auth user)
    const { error: profileError } = await supabase.from("profiles").upsert(
      {
        id: user.id,
        email: user.email ?? "",
        full_name: payload.full_name,
        headline: payload.headline || null,
        employment_status: payload.employment_status || null,
        experience_level: payload.experience_level || null,
        skills: payload.skills,
        career_interests: payload.career_interests,
      },
      { onConflict: "id" }
    );

    if (profileError) {
      const msg = profileError.message.toLowerCase();
      if (
        profileError.code === "42703" ||
        profileError.code === "PGRST204" ||
        msg.includes("does not exist") ||
        msg.includes("schema cache")
      ) {
        return NextResponse.json(
          {
            error:
              "Database schema update is pending. Please run the SQL migration in Supabase SQL Editor first.",
          },
          { status: 503 }
        );
      }
      return NextResponse.json(
        { error: profileError.message || "Failed to save profile details." },
        { status: 500 }
      );
    }

    // 2. Sync education entries in public.profile_educations
    const { data: existingEduRows, error: existingEduError } = await supabase
      .from("profile_educations")
      .select("id")
      .eq("user_id", user.id);

    if (existingEduError) {
      const msg = existingEduError.message.toLowerCase();
      if (
        existingEduError.code === "42P01" ||
        existingEduError.code === "PGRST205" ||
        msg.includes("does not exist") ||
        msg.includes("schema cache")
      ) {
        return NextResponse.json(
          {
            error:
              "Education table is missing. Please run the profile SQL migration in Supabase SQL Editor.",
          },
          { status: 503 }
        );
      }
      return NextResponse.json(
        { error: existingEduError.message || "Failed to read education entries." },
        { status: 500 }
      );
    }

    const existingIds = new Set(
      (existingEduRows || []).map((row) => String(row.id))
    );
    const incomingIds = new Set(
      payload.educations
        .map((edu) => edu.id)
        .filter((id): id is string => Boolean(id && existingIds.has(id)))
    );

    const idsToDelete = [...existingIds].filter((id) => !incomingIds.has(id));
    if (idsToDelete.length > 0) {
      const { error: deleteError } = await supabase
        .from("profile_educations")
        .delete()
        .in("id", idsToDelete)
        .eq("user_id", user.id);

      if (deleteError) {
        return NextResponse.json(
          { error: deleteError.message || "Failed to remove education entry." },
          { status: 500 }
        );
      }
    }

    const toUpdate = payload.educations.filter(
      (edu) => edu.id && existingIds.has(edu.id)
    );
    const toInsert = payload.educations.filter(
      (edu) => !edu.id || !existingIds.has(edu.id)
    );

    for (const edu of toUpdate) {
      const { error: updateError } = await supabase
        .from("profile_educations")
        .update({
          institution: edu.institution,
          degree: edu.degree,
          field_of_study: edu.field_of_study,
          start_year: edu.start_year,
          graduation_year: edu.graduation_year,
        })
        .eq("id", edu.id!)
        .eq("user_id", user.id);

      if (updateError) {
        return NextResponse.json(
          { error: updateError.message || "Failed to update education entry." },
          { status: 500 }
        );
      }
    }

    if (toInsert.length > 0) {
      const { error: insertError } = await supabase
        .from("profile_educations")
        .insert(
          toInsert.map((edu) => ({
            user_id: user.id,
            institution: edu.institution,
            degree: edu.degree,
            field_of_study: edu.field_of_study,
            start_year: edu.start_year,
            graduation_year: edu.graduation_year,
          }))
        );

      if (insertError) {
        return NextResponse.json(
          { error: insertError.message || "Failed to add education entry." },
          { status: 500 }
        );
      }
    }

    // 3. Revalidate cached server views and return fresh profile
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/profile");

    const refreshed = await getAuthenticatedProfile();
    return NextResponse.json({
      profile: refreshed?.profile,
      message: "Your profile has been updated.",
    });
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred while saving your profile." },
      { status: 500 }
    );
  }
}
