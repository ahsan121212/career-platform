
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import {
  SparklesIcon,
  LayoutDashboardIcon,
  UserIcon,
  MenuIcon,
  CloseIcon,
} from "@/components/shared/Icons";

interface DashboardNavbarProps {
  fullName: string;
  email: string;
  avatarUrl?: string | null;
}

export function DashboardNavbar({
  fullName,
  email,
  avatarUrl,
}: DashboardNavbarProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    {
      label: "Overview",
      href: "/dashboard",
      icon: LayoutDashboardIcon,
      isActive: pathname === "/dashboard",
    },
    {
      label: "Profile",
      href: "/dashboard/profile",
      icon: UserIcon,
      isActive: pathname.startsWith("/dashboard/profile"),
    },
    {
      label: "CV Builder",
      href: "/dashboard/cv-builder",
      icon: SparklesIcon,
      isActive: pathname.startsWith("/dashboard/cv-builder"),
    },
  ];

  const displayName = fullName.trim() || "Graduate Candidate";

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand + Desktop Links */}
          <div className="flex items-center gap-8">
            <Link
              href="/dashboard"
              className="flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md"
            >
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-slate-900 to-blue-900 flex items-center justify-center text-white shadow-xs">
                <SparklesIcon size={16} className="text-blue-300" />
              </div>

              <div className="flex flex-col">
                <span className="text-base font-bold tracking-tight text-slate-900 leading-none">
                  Career Companion
                </span>
                <span className="text-[9px] uppercase font-semibold tracking-wider text-slate-500 mt-0.5">
                  Dashboard
                </span>
              </div>
            </Link>

            <nav
              className="hidden md:flex items-center gap-1"
              aria-label="Dashboard navigation"
            >
              {navItems.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                      item.isActive
                        ? "bg-blue-50 text-blue-700"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                    }`}
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Desktop Right User Info + Sign Out */}
          <div className="hidden md:flex items-center gap-4">
            <Link
              href="/dashboard/profile"
              className="flex items-center gap-2.5 rounded-lg px-2 py-1 hover:bg-slate-50 transition-colors"
            >
              <ProfileAvatar
                name={displayName}
                avatarUrl={avatarUrl}
                size="sm"
              />

              <div className="flex flex-col text-left">
                <span className="text-xs font-semibold text-slate-800 leading-tight">
                  {displayName}
                </span>
                <span className="text-[11px] text-slate-500 font-mono leading-tight">
                  {email}
                </span>
              </div>
            </Link>

            <LogoutButton />
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex md:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle dashboard navigation menu"
            >
              {mobileMenuOpen ? (
                <CloseIcon size={22} />
              ) : (
                <MenuIcon size={22} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-5 space-y-3 shadow-md">
          <div className="flex items-center gap-3 px-2 pb-3 border-b border-slate-100">
            <ProfileAvatar
              name={displayName}
              avatarUrl={avatarUrl}
              size="sm"
            />

            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">
                {displayName}
              </p>
              <p className="text-xs text-slate-500 font-mono truncate">
                {email}
              </p>
            </div>
          </div>

          <nav
            className="flex flex-col space-y-1"
            aria-label="Mobile dashboard navigation"
          >
            {navItems.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    item.isActive
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="pt-2 border-t border-slate-100">
            <LogoutButton className="w-full py-2.5" />
          </div>
        </div>
      )}
    </header>
  );
}
