export const CV_TEMPLATES = ["modern", "professional", "minimal"] as const;

export type CVTemplateId = (typeof CV_TEMPLATES)[number];

export interface CVTemplateMeta {
  id: CVTemplateId;
  name: string;
  description: string;
}

export const CV_TEMPLATE_METADATA: CVTemplateMeta[] = [
  {
    id: "modern",
    name: "Modern",
    description:
      "Clean contemporary layout with structured accent headers and pill skills.",
  },
  {
    id: "professional",
    name: "Professional",
    description:
      "Traditional corporate hierarchy with classic ruled dividers and formal spacing.",
  },
  {
    id: "minimal",
    name: "Minimal",
    description:
      "Typography-focused Swiss layout with generous whitespace and subtle hairlines.",
  },
];

export const CV_EMPLOYMENT_TYPES = [
  "Full-time",
  "Part-time",
  "Internship",
  "Contract",
  "Freelance",
  "Apprenticeship",
] as const;

export const LANGUAGE_PROFICIENCY_OPTIONS = [
  "Native / Bilingual",
  "Fluent",
  "Professional Working",
  "Conversational",
  "Basic",
] as const;

export const ADDITIONAL_SECTION_TYPES = [
  "Awards",
  "Volunteer Experience",
  "Publications",
  "Interests",
  "Custom",
] as const;

export type AdditionalSectionType = (typeof ADDITIONAL_SECTION_TYPES)[number];

export interface CVPersonalInfo {
  full_name: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  linkedin_url: string;
  portfolio_url: string;
}

export interface CVExperienceItem {
  id: string;
  job_title: string;
  company: string;
  location: string;
  employment_type: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  description: string;
}

export interface CVEducationItem {
  id: string;
  institution: string;
  degree: string;
  field_of_study: string;
  start_year: string;
  graduation_year: string;
  description: string;
}

export interface CVProjectItem {
  id: string;
  name: string;
  role: string;
  description: string;
  technologies: string[];
  url: string;
}

export interface CVCertificationItem {
  id: string;
  name: string;
  issuing_organization: string;
  issue_date: string;
  expiration_date: string;
  credential_url: string;
}

export interface CVLanguageItem {
  id: string;
  language: string;
  proficiency: string;
}

export interface CVAdditionalItem {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  description: string;
}

export interface CVAdditionalSection {
  id: string;
  type: AdditionalSectionType;
  title: string;
  items: CVAdditionalItem[];
}

export interface CVContent {
  personal: CVPersonalInfo;
  summary: string;
  experience: CVExperienceItem[];
  education: CVEducationItem[];
  skills: string[];
  projects: CVProjectItem[];
  certifications: CVCertificationItem[];
  languages: CVLanguageItem[];
  additional_sections: CVAdditionalSection[];
}

export interface CVRecord {
  id: string;
  user_id: string;
  title: string;
  template: CVTemplateId;
  content: CVContent;
  created_at: string;
  updated_at: string;
}

export interface CVUploadRecord {
  id: string;
  user_id: string;
  cv_id: string | null;
  storage_path: string;
  original_filename: string;
  file_type: "pdf" | "docx";
  created_at: string;
}
