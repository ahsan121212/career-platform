"use client";

import React, { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { AuthCard } from "@/components/auth/AuthCard";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { CheckCircleIcon, ArrowRightIcon } from "@/components/shared/Icons";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const redirectUrl = `${window.location.origin}/auth/callback?next=/reset-password`;

      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: redirectUrl,
        }
      );

      if (resetError) {
        setError(resetError.message);
        return;
      }

      setIsSuccess(true);
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <AuthCard
        title="Check your email"
        subtitle="Password reset instructions sent"
      >
        <div className="text-center space-y-4 py-2">
          <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <CheckCircleIcon size={28} />
          </div>

          <p className="text-sm text-slate-700 leading-relaxed">
            We sent a password reset link to <strong className="text-slate-900">{email}</strong>.
            Click the link in that email to choose a new password.
          </p>

          <p className="text-xs text-slate-500">
            Didn&apos;t receive the email? Check your spam folder or try again in a few minutes.
          </p>

          <div className="pt-4">
            <Button variant="outline" size="md" href="/login" className="w-full">
              Back to Sign In
            </Button>
          </div>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Reset your password"
      subtitle="Enter the email associated with your account"
      footer={
        <p>
          Remember your password?{" "}
          <Link
            href="/login"
            className="font-semibold text-blue-600 hover:text-blue-700 underline"
          >
            Back to Sign In
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
            {error}
          </div>
        )}

        <Input
          label="Email Address"
          type="email"
          name="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError(null);
          }}
          disabled={isLoading}
          autoComplete="email"
          helperText="We will send a secure link to reset your credentials"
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
            {isLoading ? "Sending Link..." : "Send Reset Link"}
            {!isLoading && <ArrowRightIcon size={16} />}
          </Button>
        </div>
      </form>
    </AuthCard>
  );
}
