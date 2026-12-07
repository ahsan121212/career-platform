import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createCVItemId, createEmptyCVContent } from "@/lib/cv/defaults";
import { createUserCV, listUserCVs } from "@/lib/cv/queries";
import { validateCVPayload } from "@/lib/cv/validation";

export async function GET() {
  try {
    const result = await listUserCVs();
    if (!result.authenticated) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    return NextResponse.json({
      cvs: result.cvs,
      migrationPending: result.migrationPending,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to load saved CVs.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "You must be signed in to create a CV." },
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

    const validation = validateCVPayload(body, { requireTitle: true });
    if (!validation.valid || !validation.title) {
      return NextResponse.json(
        { error: validation.error || "Invalid CV details." },
        { status: 400 }
      );
    }

    const rawObj = body as Record<string, unknown>;
    const uploadId =
      typeof rawObj.uploadId === "string" ? rawObj.uploadId.trim() : undefined;

    const cv = await createUserCV({
      userId: user.id,
      title: validation.title,
      template: validation.template || "modern",
      content: validation.content || createEmptyCVContent(),
      uploadId,
    });

    revalidatePath("/dashboard/cv-builder");
    return NextResponse.json({ cv, id: cv.id || createCVItemId("cv") }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create CV.";
    const status = message.includes("migration is pending") ? 503 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
