import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  checkAIRateLimit,
  runCVAssistant,
  type CVAIAction,
  type CVAIRequestContext,
} from "@/lib/ai/gemini";

const ALLOWED_ACTIONS = new Set<CVAIAction>([
  "generate_summary",
  "improve_summary",
  "rewrite_experience",
  "improve_bullets",
  "improve_readability",
  "correct_grammar",
  "suggest_skills",
]);

export async function POST(request: NextRequest) {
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

    const rateCheck = checkAIRateLimit(user.id);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          error: `Too many AI requests. Please wait ${rateCheck.retryAfterSeconds} seconds and try again.`,
        },
        { status: 429 }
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

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }

    const payload = body as {
      action?: unknown;
      context?: unknown;
    };

    if (
      typeof payload.action !== "string" ||
      !ALLOWED_ACTIONS.has(payload.action as CVAIAction)
    ) {
      return NextResponse.json(
        { error: "Unsupported AI writing action." },
        { status: 400 }
      );
    }

    const rawCtx = (
      payload.context && typeof payload.context === "object"
        ? payload.context
        : {}
    ) as Record<string, unknown>;

    // Sanitize and explicitly exclude all contact PII (name, email, phone, URLs, location)
    const sanitizedContext: CVAIRequestContext = {
      headline:
        typeof rawCtx.headline === "string"
          ? rawCtx.headline.slice(0, 160)
          : undefined,
      currentText:
        typeof rawCtx.currentText === "string"
          ? rawCtx.currentText.slice(0, 2500)
          : undefined,
      jobTitle:
        typeof rawCtx.jobTitle === "string"
          ? rawCtx.jobTitle.slice(0, 120)
          : undefined,
      company:
        typeof rawCtx.company === "string"
          ? rawCtx.company.slice(0, 120)
          : undefined,
      employmentType:
        typeof rawCtx.employmentType === "string"
          ? rawCtx.employmentType.slice(0, 60)
          : undefined,
      skills: Array.isArray(rawCtx.skills)
        ? rawCtx.skills
            .filter((s): s is string => typeof s === "string")
            .slice(0, 30)
        : undefined,
      education: Array.isArray(rawCtx.education)
        ? rawCtx.education.slice(0, 8).map((e) => {
            const row = (e && typeof e === "object" ? e : {}) as Record<
              string,
              unknown
            >;
            return {
              degree: typeof row.degree === "string" ? row.degree.slice(0, 100) : "",
              field_of_study:
                typeof row.field_of_study === "string"
                  ? row.field_of_study.slice(0, 100)
                  : "",
              institution:
                typeof row.institution === "string"
                  ? row.institution.slice(0, 120)
                  : "",
            };
          })
        : undefined,
      experienceTitles: Array.isArray(rawCtx.experienceTitles)
        ? rawCtx.experienceTitles.slice(0, 8).map((e) => {
            const row = (e && typeof e === "object" ? e : {}) as Record<
              string,
              unknown
            >;
            return {
              job_title:
                typeof row.job_title === "string"
                  ? row.job_title.slice(0, 120)
                  : "",
              company:
                typeof row.company === "string" ? row.company.slice(0, 120) : "",
            };
          })
        : undefined,
      projects: Array.isArray(rawCtx.projects)
        ? rawCtx.projects.slice(0, 8).map((p) => {
            const row = (p && typeof p === "object" ? p : {}) as Record<
              string,
              unknown
            >;
            return {
              name: typeof row.name === "string" ? row.name.slice(0, 120) : "",
              role: typeof row.role === "string" ? row.role.slice(0, 100) : "",
              technologies: Array.isArray(row.technologies)
                ? row.technologies
                    .filter((t): t is string => typeof t === "string")
                    .slice(0, 15)
                : [],
            };
          })
        : undefined,
    };

    const result = await runCVAssistant(
      payload.action as CVAIAction,
      sanitizedContext
    );

    return NextResponse.json(result);
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Unable to process AI request at this time.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
