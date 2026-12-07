import React from "react";
import Link from "next/link";
import { SparklesIcon } from "@/components/shared/Icons";

interface AuthCardProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md"
        >
          <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-slate-900 to-blue-900 flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform duration-150">
            <SparklesIcon size={18} className="text-blue-300" />
          </div>
          <div className="flex flex-col text-left">
            <span className="text-lg font-bold tracking-tight text-slate-900 leading-none">
              Career Companion
            </span>
            <span className="text-[10px] uppercase font-semibold tracking-wider text-slate-500 mt-0.5">
              AI Platform
            </span>
          </div>
        </Link>
        <h1 className="mt-6 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          {title}
        </h1>
        <p className="mt-2 text-sm text-slate-600 max-w-sm mx-auto">
          {subtitle}
        </p>
      </div>

      {/* Main Card */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white py-8 px-6 sm:px-10 rounded-2xl border border-slate-200/90 shadow-sm">
          {children}
        </div>

        {footer && <div className="mt-6 text-center text-xs text-slate-500">{footer}</div>}
      </div>
    </div>
  );
}
