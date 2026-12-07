"use client";

import React, { useState } from "react";
import { ProfileView } from "@/components/profile/ProfileView";
import { ProfileEditor } from "@/components/profile/ProfileEditor";
import { Button } from "@/components/ui/Button";
import type { UserProfile } from "@/types/profile";
import { CheckCircleIcon, EditIcon } from "@/components/shared/Icons";

interface ProfilePageClientProps {
  initialProfile: UserProfile;
  initialMode?: "view" | "edit";
  migrationPending?: boolean;
}

export function ProfilePageClient({
  initialProfile,
  initialMode = "view",
  migrationPending = false,
}: ProfilePageClientProps) {
  const [profile, setProfile] = useState<UserProfile>(initialProfile);
  const [isEditing, setIsEditing] = useState(initialMode === "edit");
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const handleSaved = (updatedProfile: UserProfile) => {
    setProfile(updatedProfile);
    setIsEditing(false);
    setBannerMessage("Your career profile has been updated successfully.");
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Personal Career Profile
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage your personal details, education history, skills, and career
            interests.
          </p>
        </div>

        {!isEditing && (
          <Button
            variant="accent"
            size="md"
            onClick={() => {
              setBannerMessage(null);
              setIsEditing(true);
            }}
            className="self-start sm:self-auto"
          >
            <EditIcon size={15} />
            <span>Edit Profile</span>
          </Button>
        )}
      </div>

      {/* Pending Database Migration Warning */}
      {migrationPending && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-900"
        >
          <span className="font-bold block mb-0.5">
            Database Migration Required
          </span>
          Some profile columns or the education table are not yet present in
          Supabase. Please execute{" "}
          <code className="font-mono bg-amber-100 px-1.5 py-0.5 rounded">
            supabase/migrations/20261201_extend_user_profile.sql
          </code>{" "}
          in your Supabase SQL Editor before saving extended profile fields.
        </div>
      )}

      {/* Save Confirmation Banner */}
      {bannerMessage && !isEditing && (
        <div
          role="status"
          className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-medium text-emerald-800 flex items-center gap-2.5"
        >
          <CheckCircleIcon size={18} className="text-emerald-600 shrink-0" />
          <span>{bannerMessage}</span>
        </div>
      )}

      {isEditing ? (
        <ProfileEditor
          profile={profile}
          onSaved={handleSaved}
          onCancel={() => {
            setBannerMessage(null);
            setIsEditing(false);
          }}
        />
      ) : (
        <ProfileView
          profile={profile}
          onEditClick={() => {
            setBannerMessage(null);
            setIsEditing(true);
          }}
        />
      )}
    </div>
  );
}
