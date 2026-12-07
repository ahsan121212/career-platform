/**
 * Server-only Gemini AI integration for the Career Companion CV Builder.
 *
 * Required & Optional Environment Variables (server-side only):
 * - GEMINI_API_KEY (Required): Google Gemini API key configured in .env.local
 * - GEMINI_MODEL (Optional): Gemini model identifier to use for generation.
 *   Defaults to "gemini-2.5-flash" if not set in the environment.
 *   Change GEMINI_MODEL in .env.local or deployment settings to switch models
 *   without modifying application code.
 */

export const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";

export type CVAIAction =
  | "generate_summary"
  | "improve_summary"
  | "rewrite_experience"
  | "improve_bullets"
  | "improve_readability"
  | "correct_grammar"
  | "suggest_skills";

export interface CVAIRequestContext {
  headline?: string;
  targetRole?: string;
  currentText?: string;
  jobTitle?: string;
  company?: string;
  employmentType?: string;
  skills?: string[];
  education?: Array<{
    degree: string;
    field_of_study: string;
    institution: string;
  }>;
  experienceTitles?: Array<{
    job_title: string;
    company: string;
  }>;
  projects?: Array<{
    name: string;
    role: string;
    technologies: string[];
  }>;
}

export interface CVAIResponse {
  needsMoreInfo: boolean;
  followUpQuestion?: string;
  suggestionText?: string;
  suggestedSkills?: string[];
  notes?: string;
  model: string;
}

// Lightweight per-user in-memory sliding-window rate limiter
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 15;
const userRequestTimestamps = new Map<string, number[]>();

export function checkAIRateLimit(userId: string): {
  allowed: boolean;
  retryAfterSeconds?: number;
} {
  const now = Date.now();
  const existing = userRequestTimestamps.get(userId) || [];
  const recent = existing.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = recent[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldest)) / 1000)
    );
    userRequestTimestamps.set(userId, recent);
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  userRequestTimestamps.set(userId, recent);
  return { allowed: true };
}

const SYSTEM_INSTRUCTION = `You are a careful, truthful career writing assistant inside Career Companion.
You help students and fresh graduates write clear, concise, professional CV content.

STRICT GROUNDING RULES (MUST NEVER BE VIOLATED):
1. NEVER invent employment history, job titles, companies, qualifications, degrees, certifications, skills, projects, dates, or achievements.
2. NEVER add metrics, percentages, revenue numbers, team sizes, or results unless explicitly stated in the user-supplied input.
3. Base every word strictly on the confirmed details provided by the user.
4. Keep language natural, professional, and concise. Avoid generic buzzwords ("synergy", "rockstar", "ninja", "visionary", "dynamic self-starter").
5. If the user provides insufficient details to fulfill the request truthfully without guessing, set "needsMoreInfo": true and provide a concrete "followUpQuestion" asking the user for the missing facts. Do NOT fabricate filler text.
6. Never include personal contact information (names, emails, phone numbers, addresses, URLs).
7. Always respond with valid JSON matching the exact schema requested.`;

function buildPromptForAction(
  action: CVAIAction,
  ctx: CVAIRequestContext
): { prompt: string; hasSufficientInput: boolean; insufficientMessage?: string } {
  const headline = (ctx.headline || "").trim().slice(0, 160);
  const currentText = (ctx.currentText || "").trim().slice(0, 2500);
  const skills = (ctx.skills || []).slice(0, 30);
  const education = (ctx.education || []).slice(0, 8);
  const experienceTitles = (ctx.experienceTitles || []).slice(0, 8);
  const projects = (ctx.projects || []).slice(0, 8);

  if (action === "generate_summary") {
    const hasFacts =
      Boolean(headline) ||
      skills.length > 0 ||
      education.length > 0 ||
      experienceTitles.length > 0 ||
      projects.length > 0;

    if (!hasFacts) {
      return {
        hasSufficientInput: false,
        insufficientMessage:
          "Please add a professional headline, at least one education entry, experience, project, or skill first so AI can draft an accurate summary based on your real background.",
        prompt: "",
      };
    }

    return {
      hasSufficientInput: true,
      prompt: `Task: Draft a concise 2-3 sentence professional CV summary strictly grounded in the candidate's confirmed background below. Do not invent any experience, degree, or metric.
Confirmed Background:
- Headline/Focus: ${headline || "Not specified"}
- Education: ${education.map((e) => `${e.degree} in ${e.field_of_study} (${e.institution})`).join("; ") || "Not specified"}
- Experience roles: ${experienceTitles.map((e) => `${e.job_title} at ${e.company}`).join("; ") || "None listed"}
- Projects: ${projects.map((p) => `${p.name}${p.role ? ` (${p.role})` : ""}${p.technologies.length ? ` [${p.technologies.join(", ")}]` : ""}`).join("; ") || "None listed"}
- Skills: ${skills.join(", ") || "None listed"}

Return JSON:
{
  "needsMoreInfo": boolean,
  "followUpQuestion": string | null,
  "suggestionText": string | null,
  "notes": string
}`,
    };
  }

  if (action === "improve_summary") {
    if (currentText.length < 15) {
      return {
        hasSufficientInput: false,
        insufficientMessage:
          "Please write at least a brief draft in your Professional Summary before asking AI to improve it.",
        prompt: "",
      };
    }
    return {
      hasSufficientInput: true,
      prompt: `Task: Improve the clarity, conciseness, grammar, and professional tone of this existing CV summary without adding any new facts, claims, or metrics.
Candidate Headline: ${headline || "Not specified"}
Existing Summary:
"""
${currentText}
"""

Return JSON:
{
  "needsMoreInfo": boolean,
  "followUpQuestion": string | null,
  "suggestionText": string | null,
  "notes": string
}`,
    };
  }

  if (action === "rewrite_experience" || action === "improve_bullets") {
    if (currentText.length < 10) {
      return {
        hasSufficientInput: false,
        insufficientMessage:
          "Please enter your responsibilities or rough notes for this role first. AI will refine your wording without inventing achievements or numbers.",
        prompt: "",
      };
    }

    const bulletRule =
      action === "improve_bullets"
        ? "Format the output as clean, concise bullet points starting with '- ' using strong action verbs strictly describing what the user wrote."
        : "Rewrite the description clearly and professionally (either concise bullet points starting with '- ' or crisp sentences) preserving all factual meaning without adding metrics or unstated outcomes.";

    return {
      hasSufficientInput: true,
      prompt: `Task: ${bulletRule}
Role context: ${ctx.jobTitle || "Role not specified"}${ctx.company ? ` at ${ctx.company}` : ""}${ctx.employmentType ? ` (${ctx.employmentType})` : ""}
User-provided description:
"""
${currentText}
"""

Return JSON:
{
  "needsMoreInfo": boolean,
  "followUpQuestion": string | null,
  "suggestionText": string | null,
  "notes": string
}`,
    };
  }

  if (action === "improve_readability" || action === "correct_grammar") {
    if (currentText.length < 10) {
      return {
        hasSufficientInput: false,
        insufficientMessage:
          "Please enter some text first so AI can review its grammar, structure, and readability.",
        prompt: "",
      };
    }

    const instruction =
      action === "correct_grammar"
        ? "Correct spelling, grammar, and punctuation errors while keeping the user's exact factual content and voice intact."
        : "Improve the structure, clarity, and readability of the text without adding any new claims, tools, or metrics.";

    return {
      hasSufficientInput: true,
      prompt: `Task: ${instruction}
User text:
"""
${currentText}
"""

Return JSON:
{
  "needsMoreInfo": boolean,
  "followUpQuestion": string | null,
  "suggestionText": string | null,
  "notes": string
}`,
    };
  }

  // suggest_skills
  const hasSkillContext =
    Boolean(headline) ||
    education.length > 0 ||
    experienceTitles.length > 0 ||
    projects.length > 0;

  if (!hasSkillContext) {
    return {
      hasSufficientInput: false,
      insufficientMessage:
        "Please add your headline, education, experience, or projects first so AI can suggest relevant skills grounded in your background.",
      prompt: "",
    };
  }

  return {
    hasSufficientInput: true,
    prompt: `Task: Suggest 5 to 10 relevant, realistic skills for the candidate to review based ONLY on their stated academic field, roles, and project technologies. Do NOT include skills already listed. Only suggest skills that directly align with what they have worked on or studied.
Confirmed Background:
- Headline: ${headline || "Not specified"}
- Education: ${education.map((e) => `${e.degree} in ${e.field_of_study}`).join("; ") || "Not specified"}
- Roles: ${experienceTitles.map((e) => e.job_title).join("; ") || "None"}
- Projects: ${projects.map((p) => `${p.name} [${p.technologies.join(", ")}]`).join("; ") || "None"}
- Already listed skills (exclude these): ${skills.join(", ") || "None"}

Return JSON:
{
  "needsMoreInfo": boolean,
  "followUpQuestion": string | null,
  "suggestedSkills": string[],
  "notes": string
}`,
  };
}

export async function runCVAssistant(
  action: CVAIAction,
  context: CVAIRequestContext
): Promise<CVAIResponse> {
  if (typeof window !== "undefined") {
    throw new Error("Gemini AI module can only be executed on the server.");
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured in server environment variables."
    );
  }

  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;

  const built = buildPromptForAction(action, context);
  if (!built.hasSufficientInput) {
    return {
      needsMoreInfo: true,
      followUpQuestion: built.insufficientMessage,
      model,
    };
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25_000);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: built.prompt }],
          },
        ],
        generationConfig: {
          temperature: 0.25,
          maxOutputTokens: 1024,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!response.ok) {
      const errorPayload = await response.json().catch(() => null);
      const apiMsg =
        errorPayload?.error?.message ||
        `Gemini API returned status ${response.status}.`;
      throw new Error(apiMsg);
    }

    const data = await response.json();
    const rawText: string | undefined =
      data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      throw new Error("Gemini returned an empty response.");
    }

    const cleanedJson = rawText
      .replace(/^```json\s*/i, "")
      .replace(/```$/i, "")
      .trim();

    const parsed = JSON.parse(cleanedJson) as {
      needsMoreInfo?: boolean;
      followUpQuestion?: string | null;
      suggestionText?: string | null;
      suggestedSkills?: unknown;
      notes?: string;
    };

    const existingLower = new Set(
      (context.skills || []).map((s) => s.trim().toLowerCase())
    );

    const suggestedSkills = Array.isArray(parsed.suggestedSkills)
      ? parsed.suggestedSkills
          .filter((s): s is string => typeof s === "string")
          .map((s) => s.trim())
          .filter((s) => s.length > 0 && !existingLower.has(s.toLowerCase()))
          .slice(0, 12)
      : undefined;

    return {
      needsMoreInfo: Boolean(parsed.needsMoreInfo),
      followUpQuestion: parsed.followUpQuestion || undefined,
      suggestionText: parsed.suggestionText?.trim() || undefined,
      suggestedSkills,
      notes: parsed.notes?.trim() || undefined,
      model,
    };
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error("AI request timed out. Please try again.");
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}
