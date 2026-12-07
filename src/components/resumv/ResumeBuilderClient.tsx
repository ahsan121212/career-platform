"use client";

import dynamic from "next/dynamic";

const ResumeBuilder = dynamic(
  () => import("@/resumv/components/builder/ResumeBuilder"),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-screen items-center justify-center bg-white text-sm text-slate-600">
        Loading experimental CV editor…
      </div>
    ),
  }
);

export default function ResumeBuilderClient() {
  return <ResumeBuilder kind="cv" />;
}
