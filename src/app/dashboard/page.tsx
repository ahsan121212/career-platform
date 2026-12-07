
import React, { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthenticatedProfile } from "@/lib/profile/queries";
import { calculateProfileCompletion } from "@/lib/profile/completion";
import { DashboardNavbar } from "@/components/dashboard/DashboardNavbar";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { Button } from "@/components/ui/Button";
import {
  CheckCircleIcon,
  FileTextIcon,
  BarChart3Icon,
  LayoutDashboardIcon,
  EditIcon,
  GraduationCapIcon,
  BriefcaseIcon,
  ArrowRightIcon,
} from "@/components/shared/Icons";

async function DashboardContent() {
  const result = await getAuthenticatedProfile();

  if (!result) {
    redirect("/login");
  }

  const { user, profile, migrationPending } = result;
  const completion = calculateProfileCompletion(profile);

  const fullName = profile.full_name || "Graduate Candidate";
  const email = profile.email;
  const isEmailVerified = Boolean(user.email_confirmed_at);

  const joinDate = user.created_at
    ? new Date(user.created_at).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "Recent";

  const latestEducation =
    profile.educations.length > 0 ? profile.educations[0] : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Shared Dashboard Navbar */}
      <DashboardNavbar
        fullName={fullName}
        email={email}
        avatarUrl={profile.avatar_url}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        {/* Database Migration Warning */}
        {migrationPending && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-900"
          >
            <span className="font-bold block mb-0.5">
              Database Migration Required
            </span>
            Run{" "}
            <code className="font-mono bg-amber-100 px-1.5 py-0.5 rounded">
              supabase/migrations/20261201_extend_user_profile.sql
            </code>{" "}
            in Supabase SQL Editor to enable saving extended profile and
            education records.
          </div>
        )}

        {/* Welcome Banner */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <ProfileAvatar
                name={fullName}
                avatarUrl={profile.avatar_url}
                size="lg"
              />

              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 mb-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-full">
                  <CheckCircleIcon size={14} className="text-emerald-600" />
                  <span>
                    {isEmailVerified
                      ? "Account Verified"
                      : "Verification Pending"}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                  Welcome, {fullName}!
                </h1>

                <p className="mt-1 text-sm text-slate-600">
                  {profile.headline ||
                    "Complete your career profile to get ready for CV building and AI analysis."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
              <div className="text-xs text-slate-500 bg-slate-50 px-3.5 py-2.5 rounded-lg border border-slate-100">
                <span className="block font-semibold text-slate-700">
                  Member Since
                </span>
                <span>{joinDate}</span>
              </div>

              <Button
                variant="accent"
                size="md"
                href="/dashboard/profile?mode=edit"
              >
                <EditIcon size={15} />
                <span>Edit Profile</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Profile Completion & Saved Profile Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Profile Completion Card - Only shown below 100% */}
          {completion.percentage < 100 && (
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Profile Completion
                  </span>

                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                    {completion.percentage}%
                  </span>
                </div>

                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300 bg-gradient-to-r from-blue-600 to-indigo-600"
                    style={{ width: `${completion.percentage}%` }}
                  />
                </div>

                <p className="mt-3 text-xs text-slate-600 leading-relaxed">
                  {completion.completedCount} of {completion.totalCount} profile
                  areas completed.
                </p>

                {completion.missingFields.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {completion.missingFields.slice(0, 4).map((field) => (
                      <span
                        key={field}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600"
                      >
                        + {field}
                      </span>
                    ))}

                    {completion.missingFields.length > 4 && (
                      <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-500">
                        +{completion.missingFields.length - 4} more
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <Link
                  href="/dashboard/profile"
                  className="text-xs font-semibold text-slate-700 hover:text-slate-900"
                >
                  View Full Profile
                </Link>

                <Link
                  href="/dashboard/profile?mode=edit"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  <span>Complete Profile</span>
                  <ArrowRightIcon size={13} />
                </Link>
              </div>
            </div>
          )}

          {/* Saved Profile Summary Card */}
          <div
            className={`${
              completion.percentage === 100
                ? "lg:col-span-12"
                : "lg:col-span-7"
            } bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-5`}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                Career Profile Summary
              </h2>

              <Link
                href="/dashboard/profile"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                Manage Details
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-1.5 text-slate-500 font-semibold uppercase tracking-wider mb-1">
                  <BriefcaseIcon size={13} />
                  <span>Status & Experience</span>
                </div>

                <p className="text-sm font-bold text-slate-900">
                  {profile.employment_status || "Status not set"}
                </p>

                <p className="text-xs text-slate-600 mt-0.5">
                  {profile.experience_level || "Experience level not set"}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-1.5 text-slate-500 font-semibold uppercase tracking-wider mb-1">
                  <GraduationCapIcon size={13} />
                  <span>Education ({profile.educations.length})</span>
                </div>

                {latestEducation ? (
                  <>
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {latestEducation.degree} in{" "}
                      {latestEducation.field_of_study}
                    </p>

                    <p className="text-xs text-slate-600 mt-0.5 truncate">
                      {latestEducation.institution}
                    </p>
                  </>
                ) : (
                  <p className="text-xs text-slate-500 italic mt-1">
                    No education entries added yet
                  </p>
                )}
              </div>
            </div>

            {/* Skills & Interests Preview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block mb-2">
                  Skills ({profile.skills.length})
                </span>

                {profile.skills.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {profile.skills.slice(0, 5).map((skill) => (
                      <span
                        key={skill}
                        className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/70 text-[11px] font-medium"
                      >
                        {skill}
                      </span>
                    ))}

                    {profile.skills.length > 5 && (
                      <span className="px-2 py-0.5 text-[11px] text-slate-500">
                        +{profile.skills.length - 5} more
                      </span>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">
                    No skills listed
                  </p>
                )}
              </div>

              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block mb-2">
                  Career Interests ({profile.career_interests.length})
                </span>

                {profile.career_interests.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {profile.career_interests.slice(0, 4).map((interest) => (
                      <span
                        key={interest}
                        className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800 border border-slate-200 text-[11px] font-medium"
                      >
                        {interest}
                      </span>
                    ))}

                    {profile.career_interests.length > 4 && (
                      <span className="px-2 py-0.5 text-[11px] text-slate-500">
                        +{profile.career_interests.length - 4} more
                      </span>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">
                    No career interests listed
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Account Status Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-xs">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
              Account Identity
            </span>
            <p className="text-base font-bold text-slate-900">{fullName}</p>
            <p className="text-xs text-slate-500 mt-1 font-mono">{email}</p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-xs">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
              Authentication Status
            </span>
            <p className="text-base font-bold text-emerald-700 flex items-center gap-1.5">
              <CheckCircleIcon size={16} />
              Session Authenticated
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Auth Provider: Email & Password
            </p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-xs">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
              Plan Tier
            </span>
            <p className="text-base font-bold text-slate-900">Free Tier</p>
            <p className="text-xs text-slate-500 mt-1">
              Access to core profile & upcoming CV tools
            </p>
          </div>
        </div>

        {/* Platform Modules Overview */}
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight mb-4">
            Platform Capabilities
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl border border-slate-200/90 p-6 shadow-xs flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                  <FileTextIcon size={20} />
                </div>

                <h3 className="text-base font-bold text-slate-900">
                  AI CV Builder
                </h3>

                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  Build and format professional, ATS-compliant CVs tailored to
                  entry-level and graduate requirements.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400">Next Phase</span>
                <span className="font-semibold text-blue-600">
                  Ready for Build
                </span>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200/90 p-6 shadow-xs flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                  <BarChart3Icon size={20} />
                </div>

                <h3 className="text-base font-bold text-slate-900">
                  AI CV Analyzer
                </h3>

                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  Diagnose CV strengths, identify missing keywords, and evaluate
                  alignment against target job descriptions.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400">Next Phase</span>
                <span className="font-semibold text-blue-600">
                  Ready for Build
                </span>
              </div>
            </div>

            <Link
              href="/dashboard/profile"
              className="bg-white rounded-xl border border-slate-200/90 p-6 shadow-xs hover:border-blue-300 hover:shadow-sm transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                  <LayoutDashboardIcon size={20} />
                </div>

                <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                  Personal Career Profile
                </h3>

                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  Manage your education history, skills, career interests, and
                  professional background.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-emerald-700 font-semibold">Active</span>
                <span className="font-semibold text-blue-600 inline-flex items-center gap-1">
                  Open Profile
                  <ArrowRightIcon size={13} />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </main>

      {/* Dashboard Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        <p>© 2026 Career Companion. All rights reserved.</p>
      </footer>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center text-xs text-slate-500">
      <div className="text-center space-y-2">
        <div className="w-8 h-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin mx-auto" />
        <p>Loading your career dashboard...</p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
