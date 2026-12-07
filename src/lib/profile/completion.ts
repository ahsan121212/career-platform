import type { ProfileCompletionResult, UserProfile } from "@/types/profile";

interface CompletionCriterion {
  label: string;
  weight: number;
  isComplete: (profile: UserProfile) => boolean;
}

const COMPLETION_CRITERIA: CompletionCriterion[] = [
  {
    label: "Full name",
    weight: 15,
    isComplete: (p) => p.full_name.trim().length >= 2,
  },
  {
    label: "Professional headline",
    weight: 15,
    isComplete: (p) => p.headline.trim().length > 0,
  },
  {
    label: "Profile picture",
    weight: 10,
    isComplete: (p) => Boolean(p.avatar_url && p.avatar_url.trim().length > 0),
  },
  {
    label: "Employment status",
    weight: 15,
    isComplete: (p) => p.employment_status.trim().length > 0,
  },
  {
    label: "Experience level",
    weight: 10,
    isComplete: (p) => p.experience_level.trim().length > 0,
  },
  {
    label: "Education history",
    weight: 15,
    isComplete: (p) =>
      p.educations.some(
        (edu) =>
          edu.institution.trim().length > 0 &&
          edu.degree.trim().length > 0 &&
          edu.field_of_study.trim().length > 0
      ),
  },
  {
    label: "Skills",
    weight: 10,
    isComplete: (p) => p.skills.length > 0,
  },
  {
    label: "Career interests",
    weight: 10,
    isComplete: (p) => p.career_interests.length > 0,
  },
];

export function calculateProfileCompletion(
  profile: UserProfile
): ProfileCompletionResult {
  let percentage = 0;
  let completedCount = 0;
  const missingFields: string[] = [];

  for (const criterion of COMPLETION_CRITERIA) {
    if (criterion.isComplete(profile)) {
      percentage += criterion.weight;
      completedCount += 1;
    } else {
      missingFields.push(criterion.label);
    }
  }

  return {
    percentage,
    completedCount,
    totalCount: COMPLETION_CRITERIA.length,
    missingFields,
  };
}
