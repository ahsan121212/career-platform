
import React from "react";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { Button } from "@/components/ui/Button";
import { calculateProfileCompletion } from "@/lib/profile/completion";
import type { UserProfile } from "@/types/profile";
import {
  BriefcaseIcon,
  CheckCircleIcon,
  EditIcon,
  GraduationCapIcon,
  UserIcon,
} from "@/components/shared/Icons";

interface ProfileViewProps {
  profile: UserProfile;
  onEditClick: () => void;
}

export function ProfileView({ profile, onEditClick }: ProfileViewProps) {
  const completion = calculateProfileCompletion(profile);

  return (
    <div className="space-y-6">
      {/* Profile Completion - Only visible below 100% */}
      {completion.percentage < 100 && (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">
                  Profile Completion
                </h2>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                  {completion.percentage}%
                </span>
              </div>

              <p className="text-xs text-slate-600">
                {completion.completedCount} of {completion.totalCount} profile
                sections completed.
              </p>
            </div>

            <Button
              variant="accent"
              size="md"
              onClick={onEditClick}
              className="shrink-0"
            >
              <EditIcon size={15} />
              <span>Complete Profile</span>
            </Button>
          </div>

          <div className="mt-4 w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full transition-all duration-300 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600"
              style={{ width: `${completion.percentage}%` }}
            />
          </div>

          {completion.missingFields.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
              <span className="font-medium text-slate-600">Remaining:</span>
              {completion.missingFields.map((field) => (
                <span
                  key={field}
                  className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px]"
                >
                  {field}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Basic Information Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-2 pb-4 border-b border-slate-100 mb-6">
          <UserIcon size={18} className="text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Basic Information
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-6">
          <ProfileAvatar
            name={profile.full_name || profile.email}
            avatarUrl={profile.avatar_url}
            size="xl"
          />

          <div className="space-y-2 flex-1 min-w-0">
            <div>
              <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
                {profile.full_name || "Name not set"}
              </h3>
              <p className="text-sm text-blue-700 font-medium mt-0.5">
                {profile.headline || (
                  <span className="text-slate-400 italic font-normal">
                    No professional headline added yet
                  </span>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 pt-1">
              <span className="font-mono bg-slate-50 border border-slate-200/80 px-2.5 py-1 rounded-md">
                {profile.email}
              </span>
              <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                <CheckCircleIcon size={13} />
                Verified account email
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Professional Information Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
          <BriefcaseIcon size={18} className="text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Professional Information
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block mb-1">
              Current Employment Status
            </span>
            <p className="text-sm font-bold text-slate-900">
              {profile.employment_status || (
                <span className="text-slate-400 font-normal italic">
                  Not specified
                </span>
              )}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block mb-1">
              Work Experience Level
            </span>
            <p className="text-sm font-bold text-slate-900">
              {profile.experience_level || (
                <span className="text-slate-400 font-normal italic">
                  Not specified
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Skills ({profile.skills.length})
            </h3>
            {profile.skills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {profile.skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200/80"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">
                No skills added yet. Click Edit Profile to add your skills.
              </p>
            )}
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Career Interests ({profile.career_interests.length})
            </h3>
            {profile.career_interests.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {profile.career_interests.map((interest) => (
                  <span
                    key={interest}
                    className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-800 border border-slate-200"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">
                No career interests added yet. Click Edit Profile to add targets.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Education Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
          <div className="flex items-center gap-2">
            <GraduationCapIcon size={18} className="text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">
              Education ({profile.educations.length})
            </h2>
          </div>
        </div>

        {profile.educations.length > 0 ? (
          <div className="space-y-4">
            {profile.educations.map((edu, index) => (
              <div
                key={edu.id || `edu-${index}`}
                className="p-4 sm:p-5 rounded-xl bg-slate-50/80 border border-slate-200/70 flex flex-col sm:flex-row sm:items-start justify-between gap-2"
              >
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {edu.degree} in {edu.field_of_study}
                  </h3>
                  <p className="text-xs font-medium text-slate-600 mt-1">
                    {edu.institution}
                  </p>
                </div>
                <span className="inline-flex items-center self-start px-2.5 py-1 rounded-md bg-white border border-slate-200 text-xs font-mono text-slate-600 shrink-0">
                  {edu.start_year} —{" "}
                  {edu.graduation_year ? edu.graduation_year : "Present"}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 px-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/60">
            <GraduationCapIcon
              size={28}
              className="mx-auto text-slate-400 mb-2"
            />
            <p className="text-sm font-medium text-slate-700">
              No education entries added yet
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Add your university, college, or degree details to strengthen your
              career profile.
            </p>
            <div className="mt-4">
              <Button variant="secondary" size="sm" onClick={onEditClick}>
                Add Education
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
