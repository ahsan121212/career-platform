"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import {
  SparklesIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  FileTextIcon,
  BarChart3Icon,
  GraduationCapIcon,
} from "@/components/shared/Icons";

export function HeroSection() {
  const [activeTab, setActiveTab] = useState<"preview" | "analysis">("preview");

  return (
    <section
      id="hero"
      className="relative pt-12 pb-20 sm:pt-16 sm:pb-28 lg:pt-20 lg:pb-32 overflow-hidden bg-gradient-to-b from-white via-slate-50/60 to-white"
    >
      {/* Subtle background decoration */}
      <div className="absolute inset-0 pointer-events-none -z-10 flex items-center justify-center">
        <div className="w-[600px] h-[400px] bg-blue-100/40 rounded-full blur-3xl opacity-60 transform -translate-y-24" />
        <div className="w-[400px] h-[300px] bg-indigo-100/30 rounded-full blur-3xl opacity-50 transform translate-x-48" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 mb-6 text-xs font-semibold tracking-wide text-slate-800 bg-white border border-slate-200/90 rounded-full shadow-xs">
            <span className="flex h-2 w-2 rounded-full bg-blue-600 animate-pulse" />
            <span className="text-slate-600 font-medium">Tailored for Students & Fresh Graduates</span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
            Build a stronger CV. <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900">
              Take control of your career.
            </span>
          </h1>

          {/* Supporting Text */}
          <p className="mt-6 text-lg sm:text-xl text-slate-600 leading-relaxed max-w-2xl mx-auto font-normal">
            Create professional CVs, discover ways to improve them, and prepare for your next career opportunity with intelligent AI-powered tools.
          </p>

          {/* CTAs */}
          <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <Button
              variant="accent"
              size="lg"
              href="/signup"
              className="w-full sm:w-auto shadow-md shadow-blue-600/20"
            >
              Get Started
              <ArrowRightIcon size={18} />
            </Button>
            <Button
              variant="secondary"
              size="lg"
              href="#features"
              className="w-full sm:w-auto"
            >
              Explore Features
            </Button>
          </div>

          {/* Quick value indicators */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircleIcon size={15} className="text-emerald-600" />
              Tailored for local and global entry standards
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircleIcon size={15} className="text-emerald-600" />
              No prior industry experience required
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircleIcon size={15} className="text-emerald-600" />
              Real-time actionable feedback
            </span>
          </div>
        </div>

        {/* Polished Visual Representation of Platform Dashboard / CV Builder */}
        <div className="mt-14 sm:mt-18 max-w-5xl mx-auto">
          <div className="rounded-2xl bg-white border border-slate-200/90 shadow-xl shadow-slate-200/50 overflow-hidden">
            {/* Window Top Bar */}
            <div className="bg-slate-900 px-4 py-3 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-slate-700" />
                  <div className="w-3 h-3 rounded-full bg-slate-700" />
                  <div className="w-3 h-3 rounded-full bg-slate-700" />
                </div>
                <div className="hidden sm:flex items-center gap-2 ml-4 px-3 py-1 bg-slate-800 rounded-md text-xs text-slate-300 font-mono">
                  <span>app.careercompanion.internal/workspace/cv-optimizer</span>
                </div>
              </div>

              {/* Interactive View Toggle */}
              <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => setActiveTab("preview")}
                  className={`px-3 py-1 rounded text-xs font-medium transition-all ${
                    activeTab === "preview"
                      ? "bg-blue-600 text-white shadow-xs"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Document View
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("analysis")}
                  className={`px-3 py-1 rounded text-xs font-medium transition-all ${
                    activeTab === "analysis"
                      ? "bg-blue-600 text-white shadow-xs"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  AI Recommendations
                </button>
              </div>
            </div>

            {/* Workspace Subheader */}
            <div className="bg-slate-50 border-b border-slate-200 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5">
                <span className="font-semibold text-slate-800">Candidate Profile:</span>
                <span className="text-slate-600 font-medium">Hassan Ahmed</span>
                <span className="text-slate-300">•</span>
                <span className="text-slate-500">BS Computer Science (2025)</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200/80 rounded-full font-semibold">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                  CV Quality Score: 88/100
                </div>
              </div>
            </div>

            {/* Mock Workspace Content */}
            <div className="p-4 sm:p-6 lg:p-8 bg-slate-100/50 grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Document Side (7 cols) */}
              <div
                className={`lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-xs ${
                  activeTab === "analysis" ? "hidden lg:block" : "block"
                }`}
              >
                <div className="border-b border-slate-100 pb-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">Hassan Ahmed</h3>
                      <p className="text-xs text-blue-700 font-medium mt-0.5">
                        Aspiring Software Engineer & Full-Stack Developer
                      </p>
                    </div>
                    <span className="text-[11px] text-slate-500 font-mono">Islamabad, PK</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">
                    Final-year computer science student with hands-on experience building scalable web applications with React, TypeScript, and Node.js. Proven ability to translate academic fundamentals into production-ready software.
                  </p>
                </div>

                {/* Education section */}
                <div className="mt-4 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <GraduationCapIcon size={15} className="text-slate-700" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      Education
                    </h4>
                  </div>
                  <div className="flex justify-between items-baseline text-xs">
                    <span className="font-semibold text-slate-800">BS in Computer Science</span>
                    <span className="text-slate-500">2021 — 2025</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    FAST NUCES • CGPA: 3.65 / 4.00
                  </p>
                </div>

                {/* Key Projects */}
                <div className="mt-4">
                  <div className="flex items-center gap-2 mb-2">
                    <FileTextIcon size={15} className="text-slate-700" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      Highlighted Projects
                    </h4>
                  </div>
                  <div className="space-y-3">
                    <div className="bg-slate-50/70 rounded-lg p-2.5 border border-slate-100 text-xs">
                      <div className="flex justify-between font-semibold text-slate-800">
                        <span>Autonomous Career Matching Portal</span>
                        <span className="text-slate-400 font-normal">Final Year Project</span>
                      </div>
                      <p className="text-slate-600 text-[11px] mt-1 leading-relaxed">
                        Engineered responsive Next.js frontend with PostgreSQL relational schema; reduced search query latency by 35% through indexing.
                      </p>
                    </div>
                    <div className="bg-slate-50/70 rounded-lg p-2.5 border border-slate-100 text-xs">
                      <div className="flex justify-between font-semibold text-slate-800">
                        <span>Real-Time Collaborative Code Board</span>
                        <span className="text-slate-400 font-normal">Independent</span>
                      </div>
                      <p className="text-slate-600 text-[11px] mt-1 leading-relaxed">
                        Implemented WebSocket synchronization supporting concurrent room edits for student study groups.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Guidance Side (5 cols) */}
              <div
                className={`lg:col-span-5 space-y-4 ${
                  activeTab === "preview" ? "hidden lg:block" : "block"
                }`}
              >
                {/* AI Analysis Summary Card */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-md bg-blue-50 text-blue-600">
                        <SparklesIcon size={16} />
                      </div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                        AI Analysis Feed
                      </h4>
                    </div>
                    <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
                      Ready for Review
                    </span>
                  </div>

                  <div className="space-y-3 text-xs">
                    {/* Feedback item 1 */}
                    <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-100">
                      <div className="flex items-center gap-1.5 text-emerald-800 font-semibold mb-1">
                        <CheckCircleIcon size={14} className="text-emerald-600" />
                        <span>Action Verbs Quantified</span>
                      </div>
                      <p className="text-emerald-700 text-[11px] leading-relaxed">
                        Great job using metrics (&quot;reduced search latency by 35%&quot;) in your project description.
                      </p>
                    </div>

                    {/* Feedback item 2 */}
                    <div className="p-3 rounded-lg bg-amber-50/70 border border-amber-100">
                      <div className="flex items-center gap-1.5 text-amber-800 font-semibold mb-1">
                        <BarChart3Icon size={14} className="text-amber-600" />
                        <span>Add Target Keywords</span>
                      </div>
                      <p className="text-amber-700 text-[11px] leading-relaxed">
                        Add &quot;REST APIs&quot; and &quot;Automated Testing&quot; to the skills section to match junior full-stack benchmarks.
                      </p>
                    </div>

                    {/* Feedback item 3 */}
                    <div className="p-3 rounded-lg bg-blue-50/70 border border-blue-100">
                      <div className="flex items-center gap-1.5 text-blue-800 font-semibold mb-1">
                        <SparklesIcon size={14} className="text-blue-600" />
                        <span>ATS Formatting Check</span>
                      </div>
                      <p className="text-blue-700 text-[11px] leading-relaxed">
                        Layout is fully compliant with modern applicant tracking systems. Structure hierarchy is optimal.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Profile Readiness Checklist */}
                <div className="bg-slate-900 rounded-xl p-4 text-white shadow-xs">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-semibold text-slate-200">Application Readiness</span>
                    <span className="text-blue-400 font-bold">88%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-gradient-to-r from-blue-500 to-indigo-400 h-full w-[88%]" />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-2.5 leading-relaxed">
                    2 recommended updates remaining before applying to target graduate trainee programs.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
