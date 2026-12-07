"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { AuthCard } from "@/components/auth/AuthCard";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { CheckCircleIcon, ArrowRightIcon } from "@/components/shared/Icons";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [errors, setErrors] = useState<{
    password?: string;
    confirmPassword?: string;
    general?: string;
  }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const validate = () => {
    const newErrors: typeof errors = {};

    if (!password || password.length < 8) {
      newErrors.password = "Password must be at least 8 characters long.";
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    setErrors({});

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) {
        setErrors({ general: error.message });
        return;
      }

      setIsSuccess(true);
      setTimeout(() => {
        router.push(
          "/login?message=" +
            encodeURIComponent(
              "Your password has been successfully updated. Please sign in."
            )
        );
      }, 2500);
    } catch {
      setErrors({
        general: "Failed to update your password. Please try again or request a new reset link.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <AuthCard
        title="Password updated"
        subtitle="Your credentials have been securely reset"
      >
        <div className="text-center space-y-4 py-2">
          <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircleIcon size={28} />
          </div>

          <p className="text-sm text-slate-700 leading-relaxed">
            Your password has been successfully changed. Redirecting you to the sign in page...
          </p>

          <div className="pt-2">
            <Button
              variant="accent"
              size="md"
              href="/login"
              className="w-full justify-center"
            >
              Sign In Now
            </Button>
          </div>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Set new password"
      subtitle="Choose a secure password for your Career Companion account"
    >
      <form onSubmit={handleResetPassword} className="space-y-4">
        {errors.general && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
            {errors.general}
          </div>
        )}

        <Input
          label="New Password"
          type="password"
          name="password"
          placeholder="At least 8 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          disabled={isLoading}
          autoComplete="new-password"
          required
        />

        <Input
          label="Confirm New Password"
          type="password"
          name="confirmPassword"
          placeholder="Re-enter your password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={errors.confirmPassword}
          disabled={isLoading}
          autoComplete="new-password"
          required
        />

        <div className="pt-2">
          <Button
            type="submit"
            variant="accent"
            size="lg"
            className="w-full justify-center shadow-xs"
            disabled={isLoading}
          >
            {isLoading ? "Updating Password..." : "Update Password"}
            {!isLoading && <ArrowRightIcon size={16} />}
          </Button>
        </div>
      </form>
    </AuthCard>
  );
}
