import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { duplicateUserCV } from "@/lib/cv/queries";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(_request: NextRequest, context: RouteContext) {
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
    const duplicated = await duplicateUserCV(user.id, id);

    if (!duplicated) {
      return NextResponse.json({ error: "CV not found." }, { status: 404 });
    }

    revalidatePath("/dashboard/cv-builder");
    return NextResponse.json({ cv: duplicated }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to duplicate CV.",
      },
      { status: 500 }
    );
  }
}
