export const instant = false;

import React from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedProfile } from "@/lib/profile/queries";
import { listUserCVs } from "@/lib/cv/queries";
import { DashboardNavbar } from "@/components/dashboard/DashboardNavbar";
import { CVBuilderOverview } from "@/components/cv/CVBuilderOverview";

export default async function CVBuilderPage() {
  const profileResult = await getAuthenticatedProfile();

  if (!profileResult) {
    redirect("/login");
  }

  const cvResult = await listUserCVs();

  if (!cvResult.authenticated) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <DashboardNavbar
        fullName={profileResult.profile.full_name}
        email={profileResult.profile.email}
        avatarUrl={profileResult.profile.avatar_url}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <CVBuilderOverview
          initialCVs={cvResult.cvs}
          migrationPending={cvResult.migrationPending}
        />
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <p>© 2026 Career Companion. All rights reserved.</p>
      </footer>
    </div>
  );
}
