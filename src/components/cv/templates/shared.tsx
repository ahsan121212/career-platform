import React from "react";
import type { CVContent } from "@/types/cv";

export interface CVTemplateProps {
  content: CVContent;
}

export function formatDisplayUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
}

export function formatDateRange(
  start: string,
  end: string,
  isCurrent?: boolean
): string {
  const s = start.trim();
  const e = isCurrent ? "Present" : end.trim();
  if (s && e) return `${s} — ${e}`;
  if (s) return s;
  if (e) return e;
  return "";
}

/**
 * Splits a multi-line description into bullet points or paragraphs cleanly.
 */
export function DescriptionBlock({
  text,
  className = "text-[12.5px] leading-relaxed text-slate-700",
  bulletClassName = "space-y-1 text-[12.5px] leading-relaxed text-slate-700",
}: {
  text: string;
  className?: string;
  bulletClassName?: string;
}) {
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return null;

  const hasBulletMarkers = lines.some((l) => /^[•\-*▪◦]\s*/.test(l));
  if (hasBulletMarkers || lines.length > 1) {
    return (
      <ul className={`list-disc pl-4 ${bulletClassName}`}>
        {lines.map((line, i) => (
          <li key={i}>{line.replace(/^[•\-*▪◦]\s*/, "")}</li>
        ))}
      </ul>
    );
  }

  return <p className={className}>{lines[0]}</p>;
}

export function hasVisibleCVContent(content: CVContent): boolean {
  const p = content.personal;
  return Boolean(
    p.full_name ||
      p.headline ||
      p.email ||
      p.phone ||
      p.location ||
      content.summary ||
      content.experience.length > 0 ||
      content.education.length > 0 ||
      content.skills.length > 0 ||
      content.projects.length > 0 ||
      content.certifications.length > 0 ||
      content.languages.length > 0 ||
      content.additional_sections.length > 0
  );
}
