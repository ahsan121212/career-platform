import { createClient } from "@/lib/supabase/server";
import type { CVContent, CVRecord, CVTemplateId } from "@/types/cv";
import { isValidCVTemplate, sanitizeCVContent } from "@/lib/cv/validation";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUUID(id: string): boolean {
  return UUID_REGEX.test(id);
}

export function isCVSchemaMissingError(
  error: { code?: string; message?: string } | null
): boolean {
  if (!error) return false;
  const code = error.code || "";
  const msg = (error.message || "").toLowerCase();
  return (
    code === "42P01" ||
    code === "42703" ||
    code === "PGRST204" ||
    code === "PGRST205" ||
    msg.includes("does not exist") ||
    msg.includes("schema cache")
  );
}

function mapCVRow(row: Record<string, unknown>): CVRecord {
  const template: CVTemplateId = isValidCVTemplate(row.template)
    ? row.template
    : "modern";

  return {
    id: String(row.id),
    user_id: String(row.user_id),
    title: String(row.title ?? "Untitled CV"),
    template,
    content: sanitizeCVContent(row.content),
    created_at: String(row.created_at ?? ""),
    updated_at: String(row.updated_at ?? ""),
  };
}

export async function listUserCVs(): Promise<{
  authenticated: boolean;
  cvs: CVRecord[];
  migrationPending: boolean;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { authenticated: false, cvs: [], migrationPending: false };
  }

  const { data, error } = await supabase
    .from("cvs")
    .select("id, user_id, title, template, content, created_at, updated_at")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  if (error) {
    if (isCVSchemaMissingError(error)) {
      return { authenticated: true, cvs: [], migrationPending: true };
    }
    throw new Error(error.message || "Failed to fetch CVs.");
  }

  const cvs = Array.isArray(data)
    ? data.map((row) => mapCVRow(row as Record<string, unknown>))
    : [];

  return { authenticated: true, cvs, migrationPending: false };
}

export async function getUserCVById(id: string): Promise<{
  authenticated: boolean;
  cv: CVRecord | null;
  migrationPending: boolean;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { authenticated: false, cv: null, migrationPending: false };
  }

  if (!isValidUUID(id)) {
    return { authenticated: true, cv: null, migrationPending: false };
  }

  const { data, error } = await supabase
    .from("cvs")
    .select("id, user_id, title, template, content, created_at, updated_at")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    if (isCVSchemaMissingError(error)) {
      return { authenticated: true, cv: null, migrationPending: true };
    }
    throw new Error(error.message || "Failed to load CV.");
  }

  if (!data) {
    return { authenticated: true, cv: null, migrationPending: false };
  }

  return {
    authenticated: true,
    cv: mapCVRow(data as Record<string, unknown>),
    migrationPending: false,
  };
}

export async function createUserCV(input: {
  userId: string;
  title: string;
  template: CVTemplateId;
  content: CVContent;
  uploadId?: string;
}): Promise<CVRecord> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("cvs")
    .insert({
      user_id: input.userId,
      title: input.title,
      template: input.template,
      content: input.content,
    })
    .select("id, user_id, title, template, content, created_at, updated_at")
    .single();

  if (error || !data) {
    if (isCVSchemaMissingError(error)) {
      throw new Error(
        "CV Builder database migration is pending. Please run supabase/migrations/20261201_create_cv_builder.sql in Supabase SQL Editor."
      );
    }
    throw new Error(error?.message || "Failed to create CV.");
  }

  const created = mapCVRow(data as Record<string, unknown>);

  // Link the upload record to this newly created CV if provided
  if (input.uploadId && isValidUUID(input.uploadId)) {
    await supabase
      .from("cv_uploads")
      .update({ cv_id: created.id })
      .eq("id", input.uploadId)
      .eq("user_id", input.userId);
  }

  return created;
}

export async function updateUserCV(
  userId: string,
  cvId: string,
  updates: {
    title?: string;
    template?: CVTemplateId;
    content?: CVContent;
  }
): Promise<CVRecord | null> {
  if (!isValidUUID(cvId)) {
    return null;
  }

  const supabase = await createClient();
  const payload: Record<string, unknown> = {};
  if (updates.title !== undefined) payload.title = updates.title;
  if (updates.template !== undefined) payload.template = updates.template;
  if (updates.content !== undefined) payload.content = updates.content;

  const { data, error } = await supabase
    .from("cvs")
    .update(payload)
    .eq("id", cvId)
    .eq("user_id", userId)
    .select("id, user_id, title, template, content, created_at, updated_at")
    .maybeSingle();

  if (error) {
    if (isCVSchemaMissingError(error)) {
      throw new Error(
        "CV Builder database migration is pending. Please run supabase/migrations/20261201_create_cv_builder.sql in Supabase SQL Editor."
      );
    }
    throw new Error(error.message || "Failed to update CV.");
  }

  return data ? mapCVRow(data as Record<string, unknown>) : null;
}

export async function duplicateUserCV(
  userId: string,
  cvId: string
): Promise<CVRecord | null> {
  if (!isValidUUID(cvId)) {
    return null;
  }

  const supabase = await createClient();
  const { data: existing, error: fetchError } = await supabase
    .from("cvs")
    .select("title, template, content")
    .eq("id", cvId)
    .eq("user_id", userId)
    .maybeSingle();

  if (fetchError) {
    throw new Error(fetchError.message || "Failed to read CV to duplicate.");
  }

  if (!existing) {
    return null;
  }

  const copyTitle = `${String(existing.title).slice(0, 105)} (Copy)`;
  const template: CVTemplateId = isValidCVTemplate(existing.template)
    ? existing.template
    : "modern";

  return createUserCV({
    userId,
    title: copyTitle,
    template,
    content: sanitizeCVContent(existing.content),
  });
}

export async function deleteUserCV(
  userId: string,
  cvId: string
): Promise<boolean> {
  if (!isValidUUID(cvId)) {
    return false;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("cvs")
    .delete()
    .eq("id", cvId)
    .eq("user_id", userId)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(error.message || "Failed to delete CV.");
  }

  return Boolean(data);
}
