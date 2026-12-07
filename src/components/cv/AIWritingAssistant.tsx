
"use client";

import React, { useMemo, useState } from "react";
import type { CVContent } from "@/types/cv";

type AIAction =
  | "generate_summary"
  | "improve_summary"
  | "rewrite_experience"
  | "improve_bullets"
  | "improve_readability"
  | "correct_grammar"
  | "suggest_skills";

interface AIResult {
  needsMoreInfo: boolean;
  followUpQuestion?: string;
  suggestionText?: string;
  suggestedSkills?: string[];
  notes?: string;
}

interface AIWritingAssistantProps {
  content: CVContent;
  onApplySummary: (value: string) => void;
  onApplyExperience: (id: string, value: string) => void;
  onApplySkills: (skills: string[]) => void;
}

const actionButtonClass =
  "rounded-lg border border-indigo-200 bg-white px-3 py-2 text-sm font-medium text-indigo-700 transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-50";

export function AIWritingAssistant({
  content,
  onApplySummary,
  onApplyExperience,
  onApplySkills,
}: AIWritingAssistantProps) {
  const [selectedExperienceId, setSelectedExperienceId] = useState(
    content.experience[0]?.id || ""
  );
  const [textTarget, setTextTarget] = useState<"summary" | "experience">(
    "summary"
  );
  const [loadingAction, setLoadingAction] = useState<AIAction | null>(null);
  const [resultAction, setResultAction] = useState<AIAction | null>(null);
  const [result, setResult] = useState<AIResult | null>(null);
  const [error, setError] = useState("");
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);

  const selectedExperience = useMemo(
    () =>
      content.experience.find((item) => item.id === selectedExperienceId) ||
      content.experience[0],
    [content.experience, selectedExperienceId]
  );

  const runAction = async (action: AIAction) => {
    setLoadingAction(action);
    setResultAction(action);
    setResult(null);
    setSelectedSkills([]);
    setError("");

    const targetExperience = selectedExperience;

    const currentText =
      action === "rewrite_experience" || action === "improve_bullets"
        ? targetExperience?.description || ""
        : action === "generate_summary" || action === "improve_summary"
          ? content.summary
          : textTarget === "summary"
            ? content.summary
            : targetExperience?.description || "";

    const context = {
      headline: content.personal.headline,
      currentText,
      jobTitle: targetExperience?.job_title,
      company: targetExperience?.company,
      employmentType: targetExperience?.employment_type,
      skills: content.skills,
      education: content.education.map((item) => ({
        degree: item.degree,
        field_of_study: item.field_of_study,
        institution: item.institution,
      })),
      experienceTitles: content.experience.map((item) => ({
        job_title: item.job_title,
        company: item.company,
      })),
      projects: content.projects.map((item) => ({
        name: item.name,
        role: item.role,
        technologies: item.technologies,
      })),
    };

    try {
      const response = await fetch("/api/ai/cv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, context }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(
          payload.error || "AI could not complete this request."
        );
      }

      setResult(payload as AIResult);

      if (Array.isArray(payload.suggestedSkills)) {
        setSelectedSkills(payload.suggestedSkills);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoadingAction(null);
    }
  };

  const applyTextSuggestion = () => {
    if (!result?.suggestionText) return;

    if (
      resultAction === "rewrite_experience" ||
      resultAction === "improve_bullets" ||
      ((resultAction === "correct_grammar" ||
        resultAction === "improve_readability") &&
        textTarget === "experience")
    ) {
      if (selectedExperience) {
        onApplyExperience(selectedExperience.id, result.suggestionText);
      }
    } else {
      onApplySummary(result.suggestionText);
    }

    setResult(null);
  };

  const toggleSkill = (skill: string) => {
    setSelectedSkills((current) =>
      current.includes(skill)
        ? current.filter((item) => item !== skill)
        : [...current, skill]
    );
  };

  return (
    <section className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-5">
      <div className="mb-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
          AI-powered tools
        </p>

        <h2 className="mt-1 text-lg font-semibold text-slate-900">
          AI Writing Assistant
        </h2>

        <p className="mt-1 text-sm text-slate-600">
          Improve your wording using the information in your CV. Review every
          suggestion before applying it.
        </p>
      </div>

      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-600">
            Text to review
          </span>

          <select
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800"
            value={textTarget}
            onChange={(event) =>
              setTextTarget(
                event.target.value as "summary" | "experience"
              )
            }
          >
            <option value="summary">Professional summary</option>
            <option value="experience">Work experience description</option>
          </select>
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-600">
            Experience entry
          </span>

          <select
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 disabled:bg-slate-100"
            value={selectedExperience?.id || ""}
            onChange={(event) =>
              setSelectedExperienceId(event.target.value)
            }
            disabled={content.experience.length === 0}
          >
            {content.experience.length === 0 ? (
              <option value="">Add an experience entry first</option>
            ) : (
              content.experience.map((item, index) => (
                <option key={item.id} value={item.id}>
                  {item.job_title || `Experience ${index + 1}`}
                  {item.company ? ` — ${item.company}` : ""}
                </option>
              ))
            )}
          </select>
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={actionButtonClass}
          disabled={!!loadingAction}
          onClick={() => runAction("generate_summary")}
        >
          Generate summary
        </button>

        <button
          type="button"
          className={actionButtonClass}
          disabled={!!loadingAction}
          onClick={() => runAction("improve_summary")}
        >
          Improve summary
        </button>

        <button
          type="button"
          className={actionButtonClass}
          disabled={!!loadingAction || !selectedExperience}
          onClick={() => runAction("rewrite_experience")}
        >
          Rewrite experience
        </button>

        <button
          type="button"
          className={actionButtonClass}
          disabled={!!loadingAction || !selectedExperience}
          onClick={() => runAction("improve_bullets")}
        >
          Improve bullet points
        </button>

        <button
          type="button"
          className={actionButtonClass}
          disabled={!!loadingAction}
          onClick={() => runAction("correct_grammar")}
        >
          Correct grammar
        </button>

        <button
          type="button"
          className={actionButtonClass}
          disabled={!!loadingAction}
          onClick={() => runAction("improve_readability")}
        >
          Improve readability
        </button>

        <button
          type="button"
          className={actionButtonClass}
          disabled={!!loadingAction}
          onClick={() => runAction("suggest_skills")}
        >
          Suggest skills
        </button>
      </div>

      {loadingAction && (
        <p className="mt-4 text-sm font-medium text-indigo-700" role="status">
          AI is working on your content...
        </p>
      )}

      {error && (
        <p
          className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          role="alert"
        >
          {error}
        </p>
      )}

      {result && (
        <div className="mt-4 space-y-3 rounded-lg border border-slate-200 bg-white p-4">
          {result.needsMoreInfo ? (
            <div>
              <h3 className="font-semibold text-slate-900">
                More information needed
              </h3>

              <p className="mt-1 text-sm text-slate-600">
                {result.followUpQuestion ||
                  "Add more relevant details to your CV and try again."}
              </p>
            </div>
          ) : result.suggestionText ? (
            <>
              <h3 className="font-semibold text-slate-900">
                Suggested revision
              </h3>

              <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
                {result.suggestionText}
              </p>

              {result.notes && (
                <p className="text-xs text-slate-500">{result.notes}</p>
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={applyTextSuggestion}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  Apply suggestion
                </button>

                <button
                  type="button"
                  onClick={() => setResult(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Dismiss
                </button>
              </div>
            </>
          ) : result.suggestedSkills?.length ? (
            <>
              <h3 className="font-semibold text-slate-900">
                Suggested skills
              </h3>

              <p className="text-sm text-slate-600">
                Select the skills that genuinely match your background.
              </p>

              <div className="grid gap-2 sm:grid-cols-2">
                {result.suggestedSkills.map((skill) => (
                  <label
                    key={skill}
                    className="flex items-center gap-2 text-sm text-slate-700"
                  >
                    <input
                      type="checkbox"
                      checked={selectedSkills.includes(skill)}
                      onChange={() => toggleSkill(skill)}
                    />
                    {skill}
                  </label>
                ))}
              </div>

              <button
                type="button"
                disabled={selectedSkills.length === 0}
                onClick={() => {
                  onApplySkills(selectedSkills);
                  setResult(null);
                }}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                Add selected skills
              </button>
            </>
          ) : (
            <p className="text-sm text-slate-600">
              No suggestion was returned. Please try again.
            </p>
          )}
        </div>
      )}

      <p className="mt-3 text-xs text-slate-500">
        AI suggestions are not added automatically. Check that every detail is
        accurate before applying and saving your CV.
      </p>
    </section>
  );
}
