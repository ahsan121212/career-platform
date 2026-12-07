import React from "react";
import { SectionHeading } from "@/components/shared/SectionHeading";
import {
  GraduationCapIcon,
  TargetIcon,
  ShieldCheckIcon,
  FileTextIcon,
} from "@/components/shared/Icons";

export function TrustSection() {
  const valuePillars = [
    {
      icon: GraduationCapIcon,
      title: "Bridge the Academic-to-Industry Gap",
      description:
        "University coursework and capstone projects demonstrate real talent, but students often struggle to present them in the language recruiters look for. We help translate academic accomplishments into impactful industry terminology.",
    },
    {
      icon: TargetIcon,
      title: "Structured, Objective Guidance",
      description:
        "Rather than relying on generic tips or subjective opinions, get structured, section-by-section analysis highlighting concrete areas of strength, formatting consistency, and critical missing elements.",
    },
    {
      icon: FileTextIcon,
      title: "Built Specifically for Emerging Talent",
      description:
        "Standard career tools assume decades of continuous corporate experience. Our platform is tailored specifically for students, interns, and recent graduates creating their first high-impact professional narrative.",
    },
    {
      icon: ShieldCheckIcon,
      title: "ATS-Ready Standards & Clarity",
      description:
        "Ensure your document respects modern applicant tracking system hierarchies. Avoid unparseable layouts, broken columns, and keyword gaps before submitting your applications.",
    },
  ];

  return (
    <section className="py-20 bg-slate-50 border-y border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Purpose-Built For Students"
          title="Designed for candidates presenting their qualifications for the first time"
          description="Starting a career can be daunting when most tools cater exclusively to senior professionals. Career Companion provides the specialized scaffolding students and fresh graduates need to stand out on merit."
        />

        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {valuePillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="bg-white rounded-xl p-6 border border-slate-200/80 shadow-xs hover:border-slate-300 transition-all duration-150 flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center mb-4">
                    <Icon size={20} />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 leading-snug">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
