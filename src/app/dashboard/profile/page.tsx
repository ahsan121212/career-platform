import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedProfile } from "@/lib/profile/queries";
import { DashboardNavbar } from "@/components/dashboard/DashboardNavbar";
import { ProfilePageClient } from "@/components/profile/ProfilePageClient";

interface ProfilePageProps {
  searchParams: Promise<{ mode?: string }>;
}

async function ProfileContent({ searchParams }: ProfilePageProps) {
  const result = await getAuthenticatedProfile();
  if (!result) {
    redirect("/login");
  }

  const resolvedParams = await searchParams;
  const initialMode = resolvedParams.mode === "edit" ? "edit" : "view";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <DashboardNavbar
        fullName={result.profile.full_name}
        email={result.profile.email}
        avatarUrl={result.profile.avatar_url}
      />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <ProfilePageClient
          initialProfile={result.profile}
          initialMode={initialMode}
          migrationPending={result.migrationPending}
        />
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        <p>© 2026 Career Companion. All rights reserved.</p>
      </footer>
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center text-xs text-slate-500">
      <div className="text-center space-y-2">
        <div className="w-8 h-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin mx-auto" />
        <p>Loading your career profile...</p>
      </div>
    </div>
  );
}

export default function ProfilePage({ searchParams }: ProfilePageProps) {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <ProfileContent searchParams={searchParams} />
    </Suspense>
  );
}
