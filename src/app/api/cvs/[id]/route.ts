import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  deleteUserCV,
  getUserCVById,
  updateUserCV,
} from "@/lib/cv/queries";
import { validateCVPayload } from "@/lib/cv/validation";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const result = await getUserCVById(id);

    if (!result.authenticated) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    if (result.migrationPending) {
      return NextResponse.json(
        {
          error:
            "CV Builder database migration is pending. Please run the SQL migration first.",
        },
        { status: 503 }
      );
    }

    if (!result.cv) {
      return NextResponse.json({ error: "CV not found." }, { status: 404 });
    }

    return NextResponse.json({ cv: result.cv });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load CV." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const validation = validateCVPayload(body, { requireTitle: false });
    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error || "Invalid CV update payload." },
        { status: 400 }
      );
    }

    if (
      validation.title === undefined &&
      validation.template === undefined &&
      validation.content === undefined
    ) {
      return NextResponse.json(
        { error: "No valid fields provided to update." },
        { status: 400 }
      );
    }

    const updated = await updateUserCV(user.id, id, {
      title: validation.title,
      template: validation.template,
      content: validation.content,
    });

    if (!updated) {
      return NextResponse.json({ error: "CV not found." }, { status: 404 });
    }

    revalidatePath("/dashboard/cv-builder");
    revalidatePath(`/dashboard/cv-builder/${id}`);

    return NextResponse.json({ cv: updated });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to save CV changes.";
    const status = message.includes("migration is pending") ? 503 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const deleted = await deleteUserCV(user.id, id);

    if (!deleted) {
      return NextResponse.json({ error: "CV not found." }, { status: 404 });
    }

    revalidatePath("/dashboard/cv-builder");
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete CV." },
      { status: 500 }
    );
  }
}
