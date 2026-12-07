import React from "react";
import Link from "next/link";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "accent" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  href?: string;
  className?: string;
  children: React.ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  href,
  className = "",
  children,
  ...props
}: ButtonProps) {
  const baseStyles =
    "inline-flex items-center justify-center font-medium transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none select-none";

  const sizeStyles = {
    sm: "text-xs px-3 py-1.5 rounded-md gap-1.5",
    md: "text-sm px-4 py-2.5 rounded-lg gap-2",
    lg: "text-base px-6 py-3.5 rounded-lg gap-2.5 font-semibold",
  }[size];

  const variantStyles = {
    primary:
      "bg-slate-900 hover:bg-slate-800 text-white shadow-sm hover:shadow active:scale-[0.99]",
    accent:
      "bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-600/25 hover:shadow active:scale-[0.99]",
    secondary:
      "bg-white hover:bg-slate-50 text-slate-900 border border-slate-200 shadow-xs hover:border-slate-300 active:scale-[0.99]",
    outline:
      "border border-slate-300 hover:border-slate-400 bg-transparent text-slate-800 hover:bg-slate-50/80 active:scale-[0.99]",
    ghost:
      "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 bg-transparent",
  }[variant];

  const combinedStyles = `${baseStyles} ${sizeStyles} ${variantStyles} ${className}`;

  if (href) {
    return (
      <Link href={href} className={combinedStyles}>
        {children}
      </Link>
    );
  }

  return (
    <button className={combinedStyles} {...props}>
      {children}
    </button>
  );
}
