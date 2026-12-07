import React from "react";
import { SectionHeading } from "@/components/shared/SectionHeading";
import {
  FileTextIcon,
  BarChart3Icon,
  LayoutDashboardIcon,
  CheckIcon,
} from "@/components/shared/Icons";

export function FeaturesSection() {
  const features = [
    {
      id: "cv-builder",
      icon: FileTextIcon,
      badge: "Creation & Refinement",
      title: "AI CV Builder",
      tagline:
        "Craft clean, recruiter-ready resumes tailored to your educational background and career aspirations.",
      points: [
        "Build a CV from scratch with step-by-step guidance",
        "Upload an existing CV to extract and reorganize content",
        "Improve summaries and experience descriptions with AI",
        "Choose clean, professional, ATS-compliant templates",
      ],
      preview: (
        <div className="mt-6 bg-slate-50 border border-slate-200/80 rounded-lg p-4 space-y-2.5 text-xs">
          <div className="flex items-center justify-between text-slate-500 font-medium pb-2 border-b border-slate-200/60">
            <span>Template Selection</span>
            <span className="text-blue-600 font-semibold">Standard ATS</span>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between p-2 rounded bg-white border border-slate-200/70">
              <span className="text-slate-700 font-medium">Summary Rewriter</span>
              <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-mono">
                Enhanced
              </span>
            </div>
            <div className="flex items-center justify-between p-2 rounded bg-white border border-slate-200/70">
              <span className="text-slate-700 font-medium">Academic Project Parser</span>
              <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded font-mono">
                Active
              </span>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "cv-analyzer",
      icon: BarChart3Icon,
      badge: "In-Depth Diagnosis",
      title: "AI CV Analyzer",
      tagline:
        "Evaluate your document with intelligent scrutiny before submitting it to competitive job openings.",
      points: [
        "Review CV structure and overall content clarity",
        "Identify key strengths and address critical weaknesses",
        "Receive clear, actionable improvement recommendations",
        "Compare a CV directly against a target job description",
      ],
      preview: (
        <div className="mt-6 bg-slate-50 border border-slate-200/80 rounded-lg p-4 space-y-2.5 text-xs">
          <div className="flex items-center justify-between text-slate-500 font-medium pb-2 border-b border-slate-200/60">
            <span>Target Role Match</span>
            <span className="text-emerald-700 font-bold">84% Alignment</span>
          </div>
          <div className="space-y-1.5">
            <div className="p-2 rounded bg-emerald-50/70 border border-emerald-100 text-emerald-800">
              <span className="font-semibold block">Strength Identified:</span>
              <span className="text-[11px] text-emerald-700">Clear project deliverables with tech stack tags.</span>
            </div>
            <div className="p-2 rounded bg-amber-50/70 border border-amber-100 text-amber-800">
              <span className="font-semibold block">Action Item:</span>
              <span className="text-[11px] text-amber-700">Add 2 missing keywords mentioned in role spec.</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "career-dashboard",
      icon: LayoutDashboardIcon,
      badge: "Centralized Workspace",
      title: "Personal Career Dashboard",
      tagline:
        "Keep your professional journey organized in one unified hub built for ongoing career progression.",
      points: [
        "Organize and maintain multiple targeted CV versions",
        "Access historical analysis reports and progress trends",
        "Track recent updates and document modification activity",
        "Manage personal career information and core credentials",
      ],
      preview: (
        <div className="mt-6 bg-slate-50 border border-slate-200/80 rounded-lg p-4 space-y-2.5 text-xs">
          <div className="flex items-center justify-between text-slate-500 font-medium pb-2 border-b border-slate-200/60">
            <span>Documents Managed</span>
            <span className="text-slate-700 font-semibold">3 Active Versions</span>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between p-2 rounded bg-white border border-slate-200/70">
              <span className="text-slate-700 font-medium truncate">CV_SoftwareEngineering.pdf</span>
              <span className="text-[10px] text-slate-500">Updated 2d ago</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded bg-white border border-slate-200/70">
              <span className="text-slate-700 font-medium truncate">CV_DataAnalytics.pdf</span>
              <span className="text-[10px] text-slate-500">Updated 5d ago</span>
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <section id="features" className="py-20 sm:py-28 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Core Capabilities"
          title="Everything you need to showcase your true potential"
          description="Built to address the exact challenges students face when transitioning from university classrooms to competitive job markets."
        />

        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-11 h-11 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
                      <Icon size={22} className="text-blue-300" />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-500 tracking-wide uppercase bg-slate-100 px-2.5 py-1 rounded-md">
                      {feature.badge}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-slate-900 tracking-tight">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {feature.tagline}
                  </p>

                  <div className="mt-6 pt-5 border-t border-slate-100">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 mb-3">
                      Key Highlights
                    </h4>
                    <ul className="space-y-2.5">
                      {feature.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2.5 text-xs text-slate-700">
                          <span className="mt-0.5 p-0.5 rounded-full bg-blue-50 text-blue-600 shrink-0">
                            <CheckIcon size={13} />
                          </span>
                          <span className="leading-snug">{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {feature.preview}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
