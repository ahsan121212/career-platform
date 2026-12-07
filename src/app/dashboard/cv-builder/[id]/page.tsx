export const instant = false;

import React from "react";
import { redirect, notFound } from "next/navigation";
import { getAuthenticatedProfile } from "@/lib/profile/queries";
import { getUserCVById } from "@/lib/cv/queries";
import { DashboardNavbar } from "@/components/dashboard/DashboardNavbar";
import { CVEditor } from "@/components/cv/CVEditor";

interface CVEditorPageProps {
  params: Promise<{ id: string }>;
}

export default async function CVEditorPage({
  params,
}: CVEditorPageProps) {
  const { id } = await params;

  const [profileResult, cvResult] = await Promise.all([
    getAuthenticatedProfile(),
    getUserCVById(id),
  ]);

  if (!profileResult || !cvResult.authenticated) {
    redirect("/login");
  }

  if (cvResult.migrationPending) {
    return <main className="p-8">CV database migration is pending.</main>;
  }

  if (!cvResult.cv) {
    notFound();
  }

  const profile = profileResult.profile;
  const cv = cvResult.cv;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <DashboardNavbar
        fullName={profile.full_name}
        email={profile.email}
        avatarUrl={profile.avatar_url}
      />

      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <CVEditor
          initialCV={{
            id: cv.id,
            title: cv.title,
            template: cv.template,
            content: cv.content,
          }}
        />
      </main>
    </div>
  );
}
