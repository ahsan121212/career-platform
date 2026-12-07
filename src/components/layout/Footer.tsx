import React from "react";
import Link from "next/link";
import { SparklesIcon } from "@/components/shared/Icons";

export function Footer() {
  const currentYear = 2026;

  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12 pb-12 border-b border-slate-800">
          {/* Brand info */}
          <div className="md:col-span-1 space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                <SparklesIcon size={16} className="text-white" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">
                Career Companion
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              Intelligent career tooling designed for students and fresh graduates. Craft competitive CVs, discover structural improvements, and move forward with clarity.
            </p>
          </div>

          {/* Quick Navigation */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-4">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="#hero" className="hover:text-white transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-white transition-colors">
                  Features
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-white transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#pricing" className="hover:text-white transition-colors">
                  Pricing Plans
                </a>
              </li>
            </ul>
          </div>

          {/* Platform Capabilities */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-4">
              Core Capabilities
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="#features" className="hover:text-white transition-colors">
                  AI CV Builder
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-white transition-colors">
                  AI CV Analyzer
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-white transition-colors">
                  Personal Career Dashboard
                </a>
              </li>
              <li>
                <a href="#pricing" className="hover:text-white transition-colors">
                  Free & Premium Access
                </a>
              </li>
            </ul>
          </div>

          {/* Legal Placeholders */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-4">
              Information
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="#privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#terms" className="hover:text-white transition-colors">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-white transition-colors">
                  Support & Contact
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {currentYear} Career Companion. All rights reserved.</p>
          <p className="text-slate-500">
            Engineered for emerging talent • Future-ready career tools
          </p>
        </div>
      </div>
    </footer>
  );
}
