export const EMPLOYMENT_STATUS_OPTIONS = [
  "Student",
  "Fresh Graduate",
  "Employed",
  "Other",
] as const;

export type EmploymentStatus = (typeof EMPLOYMENT_STATUS_OPTIONS)[number];

export const EXPERIENCE_LEVEL_OPTIONS = [
  "No Experience",
  "Academic Projects / Volunteering",
  "Internship Experience",
  "Entry Level (0-1 years)",
  "Junior (1-3 years)",
  "Mid-Level (3-5 years)",
  "Senior (5+ years)",
] as const;

export type ExperienceLevel = (typeof EXPERIENCE_LEVEL_OPTIONS)[number];

export interface EducationEntry {
  id?: string;
  institution: string;
  degree: string;
  field_of_study: string;
  start_year: number;
  graduation_year: number | null;
}

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  headline: string;
  avatar_url: string | null;
  employment_status: EmploymentStatus | "";
  experience_level: string;
  skills: string[];
  career_interests: string[];
  educations: EducationEntry[];
  created_at?: string;
  updated_at?: string;
}

export interface ProfilePayload {
  full_name: string;
  headline: string;
  employment_status: EmploymentStatus | "";
  experience_level: string;
  skills: string[];
  career_interests: string[];
  educations: EducationEntry[];
}

export interface ProfileValidationErrors {
  full_name?: string;
  headline?: string;
  employment_status?: string;
  experience_level?: string;
  skills?: string;
  career_interests?: string;
  educations?: Record<
    number,
    {
      institution?: string;
      degree?: string;
      field_of_study?: string;
      start_year?: string;
      graduation_year?: string;
    }
  >;
  general?: string;
}

export interface ProfileCompletionResult {
  percentage: number;
  completedCount: number;
  totalCount: number;
  missingFields: string[];
}
