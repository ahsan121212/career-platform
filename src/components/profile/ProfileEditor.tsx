"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { TagInput } from "@/components/profile/TagInput";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { validateProfileInput } from "@/lib/profile/validation";
import {
  EMPLOYMENT_STATUS_OPTIONS,
  EXPERIENCE_LEVEL_OPTIONS,
  type EducationEntry,
  type EmploymentStatus,
  type ProfileValidationErrors,
  type UserProfile,
} from "@/types/profile";
import {
  BriefcaseIcon,
  CameraIcon,
  CheckCircleIcon,
  GraduationCapIcon,
  PlusIcon,
  TrashIcon,
  UserIcon,
} from "@/components/shared/Icons";

interface ProfileEditorProps {
  profile: UserProfile;
  onSaved: (updatedProfile: UserProfile) => void;
  onCancel: () => void;
}

interface EditableEducation {
  id?: string;
  institution: string;
  degree: string;
  field_of_study: string;
  start_year: string;
  graduation_year: string;
}

function toEditableEducations(entries: EducationEntry[]): EditableEducation[] {
  return entries.map((entry) => ({
    id: entry.id,
    institution: entry.institution,
    degree: entry.degree,
    field_of_study: entry.field_of_study,
    start_year: String(entry.start_year),
    graduation_year:
      entry.graduation_year !== null ? String(entry.graduation_year) : "",
  }));
}

export function ProfileEditor({
  profile,
  onSaved,
  onCancel,
}: ProfileEditorProps) {
  const router = useRouter();

  const [fullName, setFullName] = useState(profile.full_name);
  const [headline, setHeadline] = useState(profile.headline);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(profile.avatar_url);
  const [employmentStatus, setEmploymentStatus] = useState<
    EmploymentStatus | ""
  >(profile.employment_status);
  const [experienceLevel, setExperienceLevel] = useState(
    profile.experience_level
  );
  const [skills, setSkills] = useState<string[]>(profile.skills);
  const [careerInterests, setCareerInterests] = useState<string[]>(
    profile.career_interests
  );
  const [educations, setEducations] = useState<EditableEducation[]>(() =>
    toEditableEducations(profile.educations)
  );

  const [errors, setErrors] = useState<ProfileValidationErrors>({});
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [avatarMessage, setAvatarMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [saveMessage, setSaveMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleAvatarUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      setAvatarMessage({
        type: "error",
        text: "Please choose a JPG, PNG, or WebP image.",
      });
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setAvatarMessage({
        type: "error",
        text: "Image must be 2 MB or smaller.",
      });
      return;
    }

    setIsUploadingAvatar(true);
    setAvatarMessage(null);

    try {
      const formData = new FormData();
      formData.append("avatar", file);

      const res = await fetch("/api/profile/avatar", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setAvatarMessage({
          type: "error",
          text: data.error || "Failed to upload profile picture.",
        });
        return;
      }

      setAvatarUrl(data.avatar_url);
      setAvatarMessage({
        type: "success",
        text: "Profile picture updated.",
      });
      router.refresh();
    } catch {
      setAvatarMessage({
        type: "error",
        text: "Unable to upload profile picture. Please try again.",
      });
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleAvatarRemove = async () => {
    setIsUploadingAvatar(true);
    setAvatarMessage(null);

    try {
      const res = await fetch("/api/profile/avatar", {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setAvatarMessage({
          type: "error",
          text: data.error || "Failed to remove profile picture.",
        });
        return;
      }

      setAvatarUrl(null);
      setAvatarMessage({
        type: "success",
        text: "Profile picture removed.",
      });
      router.refresh();
    } catch {
      setAvatarMessage({
        type: "error",
        text: "Unable to remove profile picture.",
      });
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const addEducation = () => {
    setEducations((prev) => [
      ...prev,
      {
        institution: "",
        degree: "",
        field_of_study: "",
        start_year: String(new Date().getFullYear()),
        graduation_year: "",
      },
    ]);
  };

  const removeEducation = (index: number) => {
    setEducations((prev) => prev.filter((_, idx) => idx !== index));
    setErrors((prev) => {
      if (!prev.educations) return prev;
      const nextEduErrors = { ...prev.educations };
      delete nextEduErrors[index];
      return { ...prev, educations: nextEduErrors };
    });
  };

  const updateEducation = (
    index: number,
    field: keyof EditableEducation,
    value: string
  ) => {
    setEducations((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      )
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveMessage(null);

    const candidatePayload = {
      full_name: fullName,
      headline,
      employment_status: employmentStatus,
      experience_level: experienceLevel,
      skills,
      career_interests: careerInterests,
      educations: educations.map((edu) => ({
        ...(edu.id ? { id: edu.id } : {}),
        institution: edu.institution,
        degree: edu.degree,
        field_of_study: edu.field_of_study,
        start_year: edu.start_year.trim() === "" ? NaN : Number(edu.start_year),
        graduation_year:
          edu.graduation_year.trim() === ""
            ? null
            : Number(edu.graduation_year),
      })),
    };

    const validation = validateProfileInput(candidatePayload);
    if (!validation.valid || !validation.data) {
      setErrors(validation.errors);
      setSaveMessage({
        type: "error",
        text:
          validation.errors.general ||
          "Please fix the highlighted validation errors.",
      });
      return;
    }

    setErrors({});
    setIsSaving(true);

    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(validation.data),
      });

      const data = await res.json();
      if (!res.ok) {
        if (data.fieldErrors) {
          setErrors(data.fieldErrors);
        }
        setSaveMessage({
          type: "error",
          text: data.error || "Unable to save profile changes.",
        });
        return;
      }

      const updatedProfile: UserProfile = {
        ...data.profile,
        avatar_url: avatarUrl ?? data.profile?.avatar_url ?? null,
      };

      setSaveMessage({
        type: "success",
        text: data.message || "Your profile has been saved.",
      });
      router.refresh();
      onSaved(updatedProfile);
    } catch {
      setSaveMessage({
        type: "error",
        text: "A network error occurred while saving. Please try again.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {saveMessage && (
        <div
          role="alert"
          className={`p-4 rounded-xl border text-xs sm:text-sm font-medium flex items-center gap-2.5 ${
            saveMessage.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {saveMessage.type === "success" && (
            <CheckCircleIcon size={18} className="text-emerald-600 shrink-0" />
          )}
          <span>{saveMessage.text}</span>
        </div>
      )}

      {/* Basic Information */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
          <UserIcon size={18} className="text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Basic Information
          </h2>
        </div>

        {/* Profile Picture Upload */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 p-4 rounded-xl bg-slate-50 border border-slate-200/70">
          <ProfileAvatar
            name={fullName || profile.email}
            avatarUrl={avatarUrl}
            size="lg"
          />

          <div className="flex-1 space-y-2">
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Profile Picture
              </p>
              <p className="text-xs text-slate-500">
                JPG, PNG, or WebP up to 2 MB.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <label
                htmlFor="avatar-upload"
                className={`inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-xs hover:bg-slate-50 cursor-pointer transition-colors ${
                  isUploadingAvatar ? "opacity-50 pointer-events-none" : ""
                }`}
              >
                <CameraIcon size={14} />
                <span>
                  {isUploadingAvatar ? "Uploading..." : "Upload Photo"}
                </span>
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAvatarUpload}
                  disabled={isUploadingAvatar}
                  className="sr-only"
                />
              </label>

              {avatarUrl && (
                <button
                  type="button"
                  onClick={handleAvatarRemove}
                  disabled={isUploadingAvatar}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                >
                  <TrashIcon size={13} />
                  <span>Remove</span>
                </button>
              )}
            </div>

            {avatarMessage && (
              <p
                className={`text-xs font-medium ${
                  avatarMessage.type === "success"
                    ? "text-emerald-700"
                    : "text-red-600"
                }`}
              >
                {avatarMessage.text}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Input
            label="Full Name"
            name="full_name"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Hassan Ahmed"
            error={errors.full_name}
            disabled={isSaving}
            required
          />

          <Input
            label="Email Address"
            name="email"
            type="email"
            value={profile.email}
            readOnly
            disabled
            helperText="Managed by your authenticated account (read-only)"
          />
        </div>

        <Input
          label="Professional Headline"
          name="headline"
          type="text"
          value={headline}
          onChange={(e) => setHeadline(e.target.value)}
          placeholder="e.g. Final-Year Computer Science Student | Aspiring Full-Stack Developer"
          error={errors.headline}
          helperText="A concise summary of your academic background or career focus"
          disabled={isSaving}
        />
      </div>

      {/* Professional Information */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
          <BriefcaseIcon size={18} className="text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Professional Information
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label
              htmlFor="employment_status"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-700"
            >
              Current Employment Status
            </label>
            <select
              id="employment_status"
              value={employmentStatus}
              onChange={(e) =>
                setEmploymentStatus(e.target.value as EmploymentStatus | "")
              }
              disabled={isSaving}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 disabled:bg-slate-50"
            >
              <option value="">Select employment status</option>
              {EMPLOYMENT_STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            {errors.employment_status && (
              <p className="text-xs text-red-600 font-medium">
                {errors.employment_status}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="experience_level"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-700"
            >
              Work Experience Level
            </label>
            <select
              id="experience_level"
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              disabled={isSaving}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 disabled:bg-slate-50"
            >
              <option value="">Select experience level</option>
              {EXPERIENCE_LEVEL_OPTIONS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
            {errors.experience_level && (
              <p className="text-xs text-red-600 font-medium">
                {errors.experience_level}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
          <TagInput
            label="Skills"
            items={skills}
            onChange={setSkills}
            placeholder="e.g. TypeScript, SQL, Financial Modeling"
            helperText="Press Enter or click Add to include each skill"
            error={errors.skills}
            disabled={isSaving}
            chipVariant="blue"
          />

          <TagInput
            label="Career Interests"
            items={careerInterests}
            onChange={setCareerInterests}
            placeholder="e.g. Software Engineering, Data Analytics"
            helperText="Target roles or industries you are exploring"
            error={errors.career_interests}
            disabled={isSaving}
            chipVariant="slate"
          />
        </div>
      </div>

      {/* Education Section */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <GraduationCapIcon size={18} className="text-blue-600" />
            <div>
              <h2 className="text-lg font-bold text-slate-900">Education</h2>
              <p className="text-xs text-slate-500">
                Add your university, college, or certification education entries.
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={addEducation}
            disabled={isSaving}
          >
            <PlusIcon size={15} />
            <span>Add Education</span>
          </Button>
        </div>

        {educations.length === 0 ? (
          <div className="text-center py-8 px-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/60">
            <p className="text-sm font-medium text-slate-700">
              No education entries added yet
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Click &quot;Add Education&quot; above to add a degree or institution.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {educations.map((edu, index) => {
              const rowErr = errors.educations?.[index] || {};
              return (
                <div
                  key={edu.id || `new-edu-${index}`}
                  className="p-5 rounded-xl bg-slate-50/80 border border-slate-200 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Education Entry #{index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeEducation(index)}
                      disabled={isSaving}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:text-red-700 px-2.5 py-1 rounded-md hover:bg-red-50 transition-colors"
                    >
                      <TrashIcon size={14} />
                      <span>Remove</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <Input
                        label="Institution"
                        name={`edu-institution-${index}`}
                        type="text"
                        value={edu.institution}
                        onChange={(e) =>
                          updateEducation(index, "institution", e.target.value)
                        }
                        placeholder="e.g. FAST NUCES / NUST / LUMS"
                        error={rowErr.institution}
                        disabled={isSaving}
                        required
                      />
                    </div>

                    <Input
                      label="Degree"
                      name={`edu-degree-${index}`}
                      type="text"
                      value={edu.degree}
                      onChange={(e) =>
                        updateEducation(index, "degree", e.target.value)
                      }
                      placeholder="e.g. BS, MS, BBA, Intermediate"
                      error={rowErr.degree}
                      disabled={isSaving}
                      required
                    />

                    <Input
                      label="Field of Study"
                      name={`edu-field-${index}`}
                      type="text"
                      value={edu.field_of_study}
                      onChange={(e) =>
                        updateEducation(index, "field_of_study", e.target.value)
                      }
                      placeholder="e.g. Computer Science, Accounting & Finance"
                      error={rowErr.field_of_study}
                      disabled={isSaving}
                      required
                    />

                    <Input
                      label="Start Year"
                      name={`edu-start-${index}`}
                      type="number"
                      min={1950}
                      max={2100}
                      value={edu.start_year}
                      onChange={(e) =>
                        updateEducation(index, "start_year", e.target.value)
                      }
                      placeholder="e.g. 2021"
                      error={rowErr.start_year}
                      disabled={isSaving}
                      required
                    />

                    <Input
                      label="Graduation Year"
                      name={`edu-grad-${index}`}
                      type="number"
                      min={1950}
                      max={2100}
                      value={edu.graduation_year}
                      onChange={(e) =>
                        updateEducation(
                          index,
                          "graduation_year",
                          e.target.value
                        )
                      }
                      placeholder="e.g. 2025 (or leave blank if ongoing)"
                      error={rowErr.graduation_year}
                      disabled={isSaving}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Form Footer Actions */}
      <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={onCancel}
          disabled={isSaving}
          className="w-full sm:w-auto"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="accent"
          size="lg"
          disabled={isSaving || isUploadingAvatar}
          className="w-full sm:w-auto shadow-xs"
        >
          {isSaving ? "Saving Profile..." : "Save Profile"}
        </Button>
      </div>
    </form>
  );
}
