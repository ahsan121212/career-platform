
import React from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedProfile } from "@/lib/profile/queries";
import { createCVContentFromProfile } from "@/lib/cv/defaults";
import { DashboardNavbar } from "@/components/dashboard/DashboardNavbar";
import { CVBuilderCreate } from "@/components/cv/CVBuilderCreate";

export default async function NewCVPage() {
  const profileResult = await getAuthenticatedProfile();

  if (!profileResult) {
    redirect("/login");
  }

  const initialContent = createCVContentFromProfile(
    profileResult.profile
  );

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <DashboardNavbar
        fullName={profileResult.profile.full_name}
        email={profileResult.profile.email}
        avatarUrl={profileResult.profile.avatar_url}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <CVBuilderCreate initialContent={initialContent} />
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-500">
        © 2026 Career Companion. All rights reserved.
      </footer>
    </div>
  );
}
