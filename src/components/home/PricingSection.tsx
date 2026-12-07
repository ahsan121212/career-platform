import React from "react";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Button } from "@/components/ui/Button";
import { CheckIcon, SparklesIcon } from "@/components/shared/Icons";

export function PricingSection() {
  const plans = [
    {
      name: "Free",
      badge: "Core Access",
      headline: "Essential tools for students building their first resume",
      status: "Available at Launch",
      isPopular: false,
      ctaLabel: "Start Free",
      ctaVariant: "secondary" as const,
      features: [
        "Step-by-step CV builder from scratch",
        "Upload existing CV document",
        "Clean, standard ATS-compliant template",
        "Basic structure and formatting analysis",
        "Core profile and contact details management",
        "Standard high-quality PDF export",
      ],
    },
    {
      name: "Premium",
      badge: "Advanced AI",
      headline: "Comprehensive tools for competitive career advancement",
      status: "Pricing Coming Soon",
      isPopular: true,
      ctaLabel: "Join Waitlist",
      ctaVariant: "accent" as const,
      features: [
        "Everything included in the Free plan",
        "AI-powered bullet point & summary rewriting",
        "In-depth CV vs. Job Description matching",
        "Advanced ATS keyword density diagnostics",
        "Multiple tailored CV version management",
        "Expanded library of modern professional templates",
        "Priority analysis reporting and progress history",
      ],
    },
  ];

  return (
    <section id="pricing" className="py-20 sm:py-28 bg-white border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Transparent Plans"
          title="Simple, accessible plans for every stage of your journey"
          description="Designed to empower every graduate to present their qualifications effectively, with advanced AI enhancements available when you need them."
        />

        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto items-stretch">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl p-7 sm:p-8 flex flex-col justify-between transition-all duration-150 ${
                plan.isPopular
                  ? "bg-slate-900 text-white border-2 border-blue-500 shadow-xl relative"
                  : "bg-white text-slate-900 border border-slate-200/90 shadow-xs hover:border-slate-300"
              }`}
            >
              <div>
                {/* Header Badge */}
                <div className="flex items-center justify-between mb-4">
                  <span
                    className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-md ${
                      plan.isPopular
                        ? "bg-blue-600/30 text-blue-300 border border-blue-400/30"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {plan.badge}
                  </span>
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded ${
                      plan.isPopular
                        ? "bg-slate-800 text-blue-300"
                        : "bg-slate-50 text-slate-500 border border-slate-200"
                    }`}
                  >
                    {plan.status}
                  </span>
                </div>

                <div className="flex items-baseline justify-between">
                  <h3 className="text-2xl font-bold tracking-tight">
                    {plan.name}
                  </h3>
                </div>

                <p
                  className={`mt-2 text-xs sm:text-sm leading-relaxed ${
                    plan.isPopular ? "text-slate-300" : "text-slate-600"
                  }`}
                >
                  {plan.headline}
                </p>

                {/* Features List */}
                <div
                  className={`mt-6 pt-6 border-t ${
                    plan.isPopular ? "border-slate-800" : "border-slate-100"
                  }`}
                >
                  <p
                    className={`text-xs font-bold uppercase tracking-wider mb-4 ${
                      plan.isPopular ? "text-slate-400" : "text-slate-800"
                    }`}
                  >
                    Included Capabilities
                  </p>
                  <ul className="space-y-3 text-xs sm:text-sm">
                    {plan.features.map((item) => (
                      <li key={item} className="flex items-start gap-3">
                        <span
                          className={`mt-0.5 p-0.5 rounded-full shrink-0 ${
                            plan.isPopular
                              ? "bg-blue-600/30 text-blue-400"
                              : "bg-blue-50 text-blue-600"
                          }`}
                        >
                          <CheckIcon size={14} />
                        </span>
                        <span
                          className={`leading-snug ${
                            plan.isPopular ? "text-slate-200" : "text-slate-700"
                          }`}
                        >
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-8 pt-6">
                <Button
                  variant={plan.ctaVariant}
                  size="lg"
                  href="/signup"
                  className={`w-full justify-center ${
                    plan.isPopular
                      ? "shadow-md shadow-blue-600/30"
                      : "border-slate-300"
                  }`}
                >
                  {plan.isPopular && <SparklesIcon size={16} />}
                  {plan.ctaLabel}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
