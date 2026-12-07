import React from "react";
import { SectionHeading } from "@/components/shared/SectionHeading";
import {
  FileTextIcon,
  SparklesIcon,
  CheckCircleIcon,
} from "@/components/shared/Icons";

export function HowItWorksSection() {
  const steps = [
    {
      number: "01",
      title: "Create your profile or upload your existing CV",
      description:
        "Begin with what you have. Enter your educational details and academic projects manually, or upload your current PDF/Word document for automatic extraction.",
      icon: FileTextIcon,
    },
    {
      number: "02",
      title: "Build and improve your CV with AI assistance",
      description:
        "Select a clean, professional template. Refine bullet points with impact-driven action verbs, rephrase descriptions, and organize key skills clearly.",
      icon: SparklesIcon,
    },
    {
      number: "03",
      title: "Analyze your CV and apply the recommendations",
      description:
        "Run your CV through comprehensive structure and ATS diagnostics. Review strengths, address identified gaps, and apply for opportunities with confidence.",
      icon: CheckCircleIcon,
    },
  ];

  return (
    <section id="how-it-works" className="py-20 sm:py-28 bg-slate-50 border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Simple Three-Step Process"
          title="From blank page to job-ready CV in minutes"
          description="A straightforward workflow designed to remove guesswork and provide immediate clarity at every stage of your job hunt."
        />

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="relative bg-white rounded-2xl p-7 border border-slate-200/90 shadow-xs hover:border-slate-300 transition-all duration-150 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-3xl font-extrabold text-slate-200 font-mono">
                      {step.number}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Icon size={20} />
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 leading-snug">
                    {step.title}
                  </h3>

                  <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
                  <span>Step {index + 1} of 3</span>
                  <span className="text-blue-600 font-semibold">Guided Flow</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
