"use client";

import React, { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { AuthCard } from "@/components/auth/AuthCard";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { CheckCircleIcon, ArrowRightIcon } from "@/components/shared/Icons";

export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [errors, setErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
    general?: string;
  }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const validate = () => {
    const newErrors: typeof errors = {};

    if (!fullName.trim() || fullName.trim().length < 2) {
      newErrors.fullName = "Please enter your full name (at least 2 characters).";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!password || password.length < 8) {
      newErrors.password = "Password must be at least 8 characters long.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    setErrors({});

    try {
      const supabase = createClient();
      const redirectUrl = `${window.location.origin}/auth/callback?next=/dashboard`;

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
          },
          emailRedirectTo: redirectUrl,
        },
      });

      if (error) {
        setErrors({ general: error.message });
        return;
      }

      // If sign up succeeded, show the email confirmation state
      if (data.user) {
        setIsSuccess(true);
      }
    } catch {
      setErrors({
        general: "An unexpected error occurred. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <AuthCard
        title="Check your email"
        subtitle="We've sent you an account verification link"
      >
        <div className="text-center space-y-4 py-2">
          <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <CheckCircleIcon size={28} />
          </div>

          <p className="text-sm text-slate-700 leading-relaxed">
            We sent a verification link to <strong className="text-slate-900">{email}</strong>.
            Please check your inbox (and spam folder) and click the link to confirm your account.
          </p>

          <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-lg text-xs text-slate-600 text-left">
            <span className="font-semibold text-slate-800 block mb-0.5">Next step:</span>
            Once confirmed, you will automatically be directed to your Career Companion dashboard.
          </div>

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
      title="Create your account"
      subtitle="Start building stronger, recruiter-ready CVs today"
      footer={
        <p>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-blue-600 hover:text-blue-700 underline"
          >
            Sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSignup} className="space-y-4">
        {errors.general && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
            {errors.general}
          </div>
        )}

        <Input
          label="Full Name"
          type="text"
          name="fullName"
          placeholder="e.g. Hassan Ahmed"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          error={errors.fullName}
          disabled={isLoading}
          autoComplete="name"
          required
        />

        <Input
          label="Email Address"
          type="email"
          name="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          disabled={isLoading}
          autoComplete="email"
          required
        />

        <Input
          label="Password"
          type="password"
          name="password"
          placeholder="At least 8 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          disabled={isLoading}
          autoComplete="new-password"
          helperText="Must be at least 8 characters long"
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
            {isLoading ? "Creating Account..." : "Create Account"}
            {!isLoading && <ArrowRightIcon size={16} />}
          </Button>
        </div>
      </form>
    </AuthCard>
  );
}
