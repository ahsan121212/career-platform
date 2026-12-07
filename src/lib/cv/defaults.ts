import type { UserProfile } from "@/types/profile";
import type {
  AdditionalSectionType,
  CVAdditionalItem,
  CVAdditionalSection,
  CVCertificationItem,
  CVContent,
  CVEducationItem,
  CVExperienceItem,
  CVLanguageItem,
  CVProjectItem,
} from "@/types/cv";

export function createCVItemId(prefix = "item"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createEmptyCVContent(): CVContent {
  return {
    personal: {
      full_name: "",
      headline: "",
      email: "",
      phone: "",
      location: "",
      linkedin_url: "",
      portfolio_url: "",
    },
    summary: "",
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    languages: [],
    additional_sections: [],
  };
}

export function createCVContentFromProfile(profile: UserProfile): CVContent {
  const base = createEmptyCVContent();

  base.personal.full_name = profile.full_name || "";
  base.personal.headline = profile.headline || "";
  base.personal.email = profile.email || "";
  base.skills = [...profile.skills];

  base.education = profile.educations.map((edu) => ({
    id: createCVItemId("edu"),
    institution: edu.institution,
    degree: edu.degree,
    field_of_study: edu.field_of_study,
    start_year: edu.start_year ? String(edu.start_year) : "",
    graduation_year:
      edu.graduation_year !== null && edu.graduation_year !== undefined
        ? String(edu.graduation_year)
        : "",
    description: "",
  }));

  return base;
}

export function createEmptyExperience(): CVExperienceItem {
  return {
    id: createCVItemId("exp"),
    job_title: "",
    company: "",
    location: "",
    employment_type: "Full-time",
    start_date: "",
    end_date: "",
    is_current: false,
    description: "",
  };
}

export function createEmptyEducation(): CVEducationItem {
  return {
    id: createCVItemId("edu"),
    institution: "",
    degree: "",
    field_of_study: "",
    start_year: "",
    graduation_year: "",
    description: "",
  };
}

export function createEmptyProject(): CVProjectItem {
  return {
    id: createCVItemId("proj"),
    name: "",
    role: "",
    description: "",
    technologies: [],
    url: "",
  };
}

export function createEmptyCertification(): CVCertificationItem {
  return {
    id: createCVItemId("cert"),
    name: "",
    issuing_organization: "",
    issue_date: "",
    expiration_date: "",
    credential_url: "",
  };
}

export function createEmptyLanguage(): CVLanguageItem {
  return {
    id: createCVItemId("lang"),
    language: "",
    proficiency: "Professional Working",
  };
}

export function createEmptyAdditionalItem(): CVAdditionalItem {
  return {
    id: createCVItemId("additem"),
    title: "",
    subtitle: "",
    date: "",
    description: "",
  };
}

export function createEmptyAdditionalSection(
  type: AdditionalSectionType
): CVAdditionalSection {
  return {
    id: createCVItemId("sec"),
    type,
    title: type === "Custom" ? "Additional Information" : type,
    items: [createEmptyAdditionalItem()],
  };
}
