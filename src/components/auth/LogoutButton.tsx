"use client";

import React, { useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface LogoutButtonProps {
  className?: string;
  redirectTo?: string;
}

export function LogoutButton({
  className = "",
  redirectTo = "/login",
}: LogoutButtonProps) {
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();
      if (error) {
        await supabase.auth.signOut({ scope: "local" });
      }
    } catch {
      // Proceed to server sign-out to guarantee cookie cleanup
    }

    try {
      await fetch("/auth/signout", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: {
          Accept: "application/json",
        },
      });
    } catch {
      // Fallback redirect below still runs
    }

    // Hard navigation clears Next.js client Router Cache and ensures
    // protected routes cannot be served from in-memory state.
    window.location.assign(redirectTo);
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isLoggingOut}
      aria-busy={isLoggingOut}
      className={`inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 hover:text-slate-900 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:opacity-50 ${className}`}
    >
      {isLoggingOut ? "Signing out..." : "Sign Out"}
    </button>
  );
}
