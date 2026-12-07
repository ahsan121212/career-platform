import {
  EMPLOYMENT_STATUS_OPTIONS,
  EXPERIENCE_LEVEL_OPTIONS,
  type EducationEntry,
  type EmploymentStatus,
  type ProfilePayload,
  type ProfileValidationErrors,
} from "@/types/profile";

const MIN_YEAR = 1950;
const MAX_YEAR = 2100;
const MAX_TAG_ITEMS = 30;
const MAX_TAG_LENGTH = 50;

/**
 * Normalizes a list of string tags (skills or career interests):
 * trims whitespace, discards empties, deduplicates case-insensitively.
 */
export function normalizeTagList(items: unknown): string[] {
  if (!Array.isArray(items)) return [];

  const seen = new Set<string>();
  const result: string[] = [];

  for (const raw of items) {
    if (typeof raw !== "string") continue;
    const cleaned = raw.trim().replace(/\s+/g, " ");
    if (!cleaned || cleaned.length > MAX_TAG_LENGTH) continue;

    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(cleaned);
    }

    if (result.length >= MAX_TAG_ITEMS) break;
  }

  return result;
}

export function isValidEmploymentStatus(
  value: string
): value is EmploymentStatus {
  return (EMPLOYMENT_STATUS_OPTIONS as readonly string[]).includes(value);
}

export function validateProfileInput(raw: unknown): {
  valid: boolean;
  data?: ProfilePayload;
  errors: ProfileValidationErrors;
} {
  const errors: ProfileValidationErrors = {};

  if (!raw || typeof raw !== "object") {
    return {
      valid: false,
      errors: { general: "Invalid profile payload." },
    };
  }

  const input = raw as Record<string, unknown>;

  const fullName =
    typeof input.full_name === "string" ? input.full_name.trim() : "";
  if (!fullName || fullName.length < 2) {
    errors.full_name = "Full name must be at least 2 characters.";
  } else if (fullName.length > 100) {
    errors.full_name = "Full name cannot exceed 100 characters.";
  }

  const headline =
    typeof input.headline === "string" ? input.headline.trim() : "";
  if (headline.length > 160) {
    errors.headline = "Professional headline cannot exceed 160 characters.";
  }

  const employmentStatus =
    typeof input.employment_status === "string"
      ? input.employment_status.trim()
      : "";
  if (employmentStatus && !isValidEmploymentStatus(employmentStatus)) {
    errors.employment_status = "Please select a valid employment status.";
  }

  const experienceLevel =
    typeof input.experience_level === "string"
      ? input.experience_level.trim()
      : "";
  if (
    experienceLevel &&
    !(EXPERIENCE_LEVEL_OPTIONS as readonly string[]).includes(experienceLevel) &&
    experienceLevel.length > 80
  ) {
    errors.experience_level = "Please select a valid experience level.";
  }

  const skills = normalizeTagList(input.skills);
  if (Array.isArray(input.skills) && input.skills.length > MAX_TAG_ITEMS) {
    errors.skills = `You can add up to ${MAX_TAG_ITEMS} skills.`;
  }

  const careerInterests = normalizeTagList(input.career_interests);
  if (
    Array.isArray(input.career_interests) &&
    input.career_interests.length > MAX_TAG_ITEMS
  ) {
    errors.career_interests = `You can add up to ${MAX_TAG_ITEMS} career interests.`;
  }

  const rawEducations = Array.isArray(input.educations) ? input.educations : [];
  if (rawEducations.length > 15) {
    errors.general = "You can add up to 15 education entries.";
  }

  const validatedEducations: EducationEntry[] = [];
  const educationErrors: NonNullable<ProfileValidationErrors["educations"]> =
    {};

  rawEducations.forEach((entry, index) => {
    if (!entry || typeof entry !== "object") {
      educationErrors[index] = { institution: "Invalid education entry." };
      return;
    }

    const edu = entry as Record<string, unknown>;
    const rowErrors: NonNullable<
      ProfileValidationErrors["educations"]
    >[number] = {};

    const institution =
      typeof edu.institution === "string" ? edu.institution.trim() : "";
    const degree = typeof edu.degree === "string" ? edu.degree.trim() : "";
    const fieldOfStudy =
      typeof edu.field_of_study === "string" ? edu.field_of_study.trim() : "";

    const startYearNum =
      typeof edu.start_year === "number"
        ? edu.start_year
        : Number(edu.start_year);

    const hasGradYear =
      edu.graduation_year !== null &&
      edu.graduation_year !== undefined &&
      edu.graduation_year !== "";

    const gradYearNum = hasGradYear
      ? typeof edu.graduation_year === "number"
        ? edu.graduation_year
        : Number(edu.graduation_year)
      : null;

    if (!institution || institution.length < 2) {
      rowErrors.institution = "Institution name is required.";
    } else if (institution.length > 150) {
      rowErrors.institution = "Institution name cannot exceed 150 characters.";
    }

    if (!degree || degree.length < 2) {
      rowErrors.degree = "Degree is required (e.g. BS, MS, Intermediate).";
    } else if (degree.length > 120) {
      rowErrors.degree = "Degree cannot exceed 120 characters.";
    }

    if (!fieldOfStudy || fieldOfStudy.length < 2) {
      rowErrors.field_of_study = "Field of study is required.";
    } else if (fieldOfStudy.length > 120) {
      rowErrors.field_of_study = "Field of study cannot exceed 120 characters.";
    }

    if (
      !Number.isInteger(startYearNum) ||
      startYearNum < MIN_YEAR ||
      startYearNum > MAX_YEAR
    ) {
      rowErrors.start_year = `Start year must be between ${MIN_YEAR} and ${MAX_YEAR}.`;
    }

    if (gradYearNum !== null) {
      if (
        !Number.isInteger(gradYearNum) ||
        gradYearNum < MIN_YEAR ||
        gradYearNum > MAX_YEAR
      ) {
        rowErrors.graduation_year = `Graduation year must be between ${MIN_YEAR} and ${MAX_YEAR}.`;
      } else if (
        Number.isInteger(startYearNum) &&
        gradYearNum < startYearNum
      ) {
        rowErrors.graduation_year =
          "Graduation year cannot be earlier than start year.";
      }
    }

    if (Object.keys(rowErrors).length > 0) {
      educationErrors[index] = rowErrors;
    } else {
      const id =
        typeof edu.id === "string" && edu.id.trim().length > 0
          ? edu.id.trim()
          : undefined;
      validatedEducations.push({
        ...(id ? { id } : {}),
        institution,
        degree,
        field_of_study: fieldOfStudy,
        start_year: startYearNum,
        graduation_year: gradYearNum,
      });
    }
  });

  if (Object.keys(educationErrors).length > 0) {
    errors.educations = educationErrors;
  }

  const hasErrors =
    Boolean(errors.full_name) ||
    Boolean(errors.headline) ||
    Boolean(errors.employment_status) ||
    Boolean(errors.experience_level) ||
    Boolean(errors.skills) ||
    Boolean(errors.career_interests) ||
    Boolean(errors.educations) ||
    Boolean(errors.general);

  if (hasErrors) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      full_name: fullName,
      headline,
      employment_status: employmentStatus as EmploymentStatus | "",
      experience_level: experienceLevel,
      skills,
      career_interests: careerInterests,
      educations: validatedEducations,
    },
    errors: {},
  };
}
