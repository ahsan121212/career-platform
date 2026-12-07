import {
  ADDITIONAL_SECTION_TYPES,
  CV_TEMPLATES,
  type AdditionalSectionType,
  type CVAdditionalSection,
  type CVCertificationItem,
  type CVContent,
  type CVEducationItem,
  type CVExperienceItem,
  type CVLanguageItem,
  type CVProjectItem,
  type CVTemplateId,
} from "@/types/cv";
import { createCVItemId, createEmptyCVContent } from "@/lib/cv/defaults";

const MAX_STRING_SHORT = 160;
const MAX_STRING_LONG = 4000;
const MAX_ARRAY_ITEMS = 40;

function cleanStr(value: unknown, maxLen = MAX_STRING_SHORT): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

function cleanMultiline(value: unknown, maxLen = MAX_STRING_LONG): string {
  if (typeof value !== "string") return "";
  return value.replace(/\r\n/g, "\n").trim().slice(0, maxLen);
}

function cleanStringArray(value: unknown, maxItems = MAX_ARRAY_ITEMS): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: string[] = [];

  for (const item of value) {
    if (typeof item !== "string") continue;
    const cleaned = item.trim().replace(/\s+/g, " ").slice(0, 80);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(cleaned);
    }
    if (out.length >= maxItems) break;
  }

  return out;
}

export function isValidCVTemplate(value: unknown): value is CVTemplateId {
  return (
    typeof value === "string" &&
    (CV_TEMPLATES as readonly string[]).includes(value)
  );
}

export function isValidUrlOrEmpty(value: string): boolean {
  if (!value) return true;
  try {
    const parsed = new URL(
      value.startsWith("http://") || value.startsWith("https://")
        ? value
        : `https://${value}`
    );
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function sanitizeCVContent(raw: unknown): CVContent {
  const empty = createEmptyCVContent();
  if (!raw || typeof raw !== "object") {
    return empty;
  }

  const input = raw as Record<string, unknown>;
  const rawPersonal =
    input.personal && typeof input.personal === "object"
      ? (input.personal as Record<string, unknown>)
      : {};

  const personal = {
    full_name: cleanStr(rawPersonal.full_name, 120),
    headline: cleanStr(rawPersonal.headline, 160),
    email: cleanStr(rawPersonal.email, 160),
    phone: cleanStr(rawPersonal.phone, 40),
    location: cleanStr(rawPersonal.location, 120),
    linkedin_url: cleanStr(rawPersonal.linkedin_url, 250),
    portfolio_url: cleanStr(rawPersonal.portfolio_url, 250),
  };

  const summary = cleanMultiline(input.summary, 2500);

  const experience: CVExperienceItem[] = Array.isArray(input.experience)
    ? input.experience.slice(0, 25).map((item) => {
        const row = (item && typeof item === "object" ? item : {}) as Record<
          string,
          unknown
        >;
        const isCurrent = Boolean(row.is_current);
        return {
          id: cleanStr(row.id, 80) || createCVItemId("exp"),
          job_title: cleanStr(row.job_title, 120),
          company: cleanStr(row.company, 120),
          location: cleanStr(row.location, 120),
          employment_type: cleanStr(row.employment_type, 60),
          start_date: cleanStr(row.start_date, 40),
          end_date: isCurrent ? "" : cleanStr(row.end_date, 40),
          is_current: isCurrent,
          description: cleanMultiline(row.description, 3000),
        };
      })
    : [];

  const education: CVEducationItem[] = Array.isArray(input.education)
    ? input.education.slice(0, 20).map((item) => {
        const row = (item && typeof item === "object" ? item : {}) as Record<
          string,
          unknown
        >;
        return {
          id: cleanStr(row.id, 80) || createCVItemId("edu"),
          institution: cleanStr(row.institution, 160),
          degree: cleanStr(row.degree, 120),
          field_of_study: cleanStr(row.field_of_study, 120),
          start_year: cleanStr(row.start_year, 20),
          graduation_year: cleanStr(row.graduation_year, 20),
          description: cleanMultiline(row.description, 1500),
        };
      })
    : [];

  const skills = cleanStringArray(input.skills, 50);

  const projects: CVProjectItem[] = Array.isArray(input.projects)
    ? input.projects.slice(0, 20).map((item) => {
        const row = (item && typeof item === "object" ? item : {}) as Record<
          string,
          unknown
        >;
        return {
          id: cleanStr(row.id, 80) || createCVItemId("proj"),
          name: cleanStr(row.name, 140),
          role: cleanStr(row.role, 120),
          description: cleanMultiline(row.description, 2500),
          technologies: cleanStringArray(row.technologies, 25),
          url: cleanStr(row.url, 250),
        };
      })
    : [];

  const certifications: CVCertificationItem[] = Array.isArray(
    input.certifications
  )
    ? input.certifications.slice(0, 20).map((item) => {
        const row = (item && typeof item === "object" ? item : {}) as Record<
          string,
          unknown
        >;
        return {
          id: cleanStr(row.id, 80) || createCVItemId("cert"),
          name: cleanStr(row.name, 160),
          issuing_organization: cleanStr(row.issuing_organization, 140),
          issue_date: cleanStr(row.issue_date, 40),
          expiration_date: cleanStr(row.expiration_date, 40),
          credential_url: cleanStr(row.credential_url, 250),
        };
      })
    : [];

  const languages: CVLanguageItem[] = Array.isArray(input.languages)
    ? input.languages.slice(0, 15).map((item) => {
        const row = (item && typeof item === "object" ? item : {}) as Record<
          string,
          unknown
        >;
        return {
          id: cleanStr(row.id, 80) || createCVItemId("lang"),
          language: cleanStr(row.language, 80),
          proficiency: cleanStr(row.proficiency, 60),
        };
      })
    : [];

  const additional_sections: CVAdditionalSection[] = Array.isArray(
    input.additional_sections
  )
    ? input.additional_sections.slice(0, 10).map((sec) => {
        const row = (sec && typeof sec === "object" ? sec : {}) as Record<
          string,
          unknown
        >;
        const rawType = cleanStr(row.type, 40);
        const type: AdditionalSectionType = (
          ADDITIONAL_SECTION_TYPES as readonly string[]
        ).includes(rawType)
          ? (rawType as AdditionalSectionType)
          : "Custom";
        const items = Array.isArray(row.items)
          ? row.items.slice(0, 20).map((entry) => {
              const e = (
                entry && typeof entry === "object" ? entry : {}
              ) as Record<string, unknown>;
              return {
                id: cleanStr(e.id, 80) || createCVItemId("additem"),
                title: cleanStr(e.title, 140),
                subtitle: cleanStr(e.subtitle, 140),
                date: cleanStr(e.date, 60),
                description: cleanMultiline(e.description, 1500),
              };
            })
          : [];

        return {
          id: cleanStr(row.id, 80) || createCVItemId("sec"),
          type,
          title: cleanStr(row.title, 80) || type,
          items,
        };
      })
    : [];

  return {
    personal,
    summary,
    experience,
    education,
    skills,
    projects,
    certifications,
    languages,
    additional_sections,
  };
}

export function validateCVPayload(
  raw: unknown,
  options: { requireTitle?: boolean } = {}
): {
  valid: boolean;
  title?: string;
  template?: CVTemplateId;
  content?: CVContent;
  error?: string;
} {
  if (!raw || typeof raw !== "object") {
    return { valid: false, error: "Invalid CV payload." };
  }

  const input = raw as Record<string, unknown>;
  let title: string | undefined;

  if (input.title !== undefined || options.requireTitle) {
    const cleanedTitle = cleanStr(input.title, 120);
    if (!cleanedTitle || cleanedTitle.length < 2) {
      return {
        valid: false,
        error: "CV title must be at least 2 characters.",
      };
    }
    title = cleanedTitle;
  }

  let template: CVTemplateId | undefined;
  if (input.template !== undefined) {
    if (!isValidCVTemplate(input.template)) {
      return { valid: false, error: "Invalid CV template selected." };
    }
    template = input.template;
  }

  let content: CVContent | undefined;
  if (input.content !== undefined) {
    content = sanitizeCVContent(input.content);

    if (
      content.personal.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(content.personal.email)
    ) {
      return {
        valid: false,
        error: "Please enter a valid email address in Personal Information.",
      };
    }
    if (!isValidUrlOrEmpty(content.personal.linkedin_url)) {
      return {
        valid: false,
        error: "Please enter a valid LinkedIn URL.",
      };
    }
    if (!isValidUrlOrEmpty(content.personal.portfolio_url)) {
      return {
        valid: false,
        error: "Please enter a valid Portfolio / Website URL.",
      };
    }
  }

  return {
    valid: true,
    ...(title !== undefined ? { title } : {}),
    ...(template !== undefined ? { template } : {}),
    ...(content !== undefined ? { content } : {}),
  };
}
