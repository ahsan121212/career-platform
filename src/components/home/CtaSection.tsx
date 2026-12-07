import React from "react";
import { Button } from "@/components/ui/Button";
import { ArrowRightIcon, SparklesIcon } from "@/components/shared/Icons";

export function CtaSection() {
  return (
    <section id="get-started" className="py-20 sm:py-28 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl bg-slate-900 overflow-hidden px-6 py-14 sm:px-12 sm:py-18 lg:py-20 text-center shadow-xl">
          {/* Subtle background glow */}
          <div className="absolute inset-0 pointer-events-none -z-10 flex items-center justify-center">
            <div className="w-[500px] h-[300px] bg-blue-600/20 rounded-full blur-3xl opacity-60" />
            <div className="w-[300px] h-[200px] bg-indigo-600/20 rounded-full blur-3xl opacity-40 translate-x-24" />
          </div>

          <div className="max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 mb-6 text-xs font-semibold uppercase tracking-wider text-blue-300 bg-blue-900/50 border border-blue-700/50 rounded-full">
              <SparklesIcon size={14} />
              Start Your Career Journey
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Ready to build a CV that opens doors?
            </h2>

            <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto">
              Take the guesswork out of your job search. Join Career Companion today and start presenting your true potential with confidence.
            </p>

            <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
              <Button
                variant="accent"
                size="lg"
                href="/signup"
                className="w-full sm:w-auto shadow-md shadow-blue-600/30"
              >
                Get Started
                <ArrowRightIcon size={18} />
              </Button>
              <Button
                variant="outline"
                size="lg"
                href="#features"
                className="w-full sm:w-auto text-white border-slate-700 hover:bg-slate-800"
              >
                Explore Features
              </Button>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-400">
              <span>✓ Free to begin</span>
              <span>✓ No credit card required</span>
              <span>✓ Tailored for students & fresh graduates</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
