
"use client";

import React, { useState } from "react";
import type { CVRecord, CVTemplateId } from "@/types/cv";
import { Button } from "@/components/ui/Button";

interface CVBuilderOverviewProps {
  initialCVs: CVRecord[];
  migrationPending: boolean;
}

const templateLabels: Record<CVTemplateId, string> = {
  modern: "Modern",
  professional: "Professional",
  minimal: "Minimal",
};

export function CVBuilderOverview({
  initialCVs,
  migrationPending,
}: CVBuilderOverviewProps) {
  const [cvs, setCvs] = useState(initialCVs);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function handleDuplicate(id: string) {
    setLoadingId(id);
    setError("");
    setNotice("");

    try {
      const response = await fetch(`/api/cvs/${id}/duplicate`, {
        method: "POST",
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to duplicate this CV.");
      }

      if (result.cv) {
        setCvs((current) => [result.cv, ...current]);
        setNotice("CV duplicated successfully.");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to duplicate this CV."
      );
    } finally {
      setLoadingId(null);
    }
  }

  async function handleDelete(id: string, title: string) {
    const confirmed = window.confirm(
      `Delete "${title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setLoadingId(id);
    setError("");
    setNotice("");

    try {
      const response = await fetch(`/api/cvs/${id}`, {
        method: "DELETE",
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to delete this CV.");
      }

      setCvs((current) => current.filter((cv) => cv.id !== id));
      setNotice("CV deleted successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete this CV."
      );
    } finally {
      setLoadingId(null);
    }
  }

  function formatDate(value: string) {
    if (!value) return "Not available";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Not available";

    return new Intl.DateTimeFormat("en", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(date);
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-blue-700">
            YOUR CAREER DOCUMENTS
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            CV Builder
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Create, edit, and manage professional CVs tailored to your career
            goals.
          </p>
        </div>

        <Button href="/dashboard/cv-builder/new" size="lg">
          <span aria-hidden="true">+</span>
          Create new CV
        </Button>
      </div>

      {migrationPending && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
          <h2 className="font-semibold text-amber-900">
            CV Builder setup is incomplete
          </h2>
          <p className="mt-1 text-sm text-amber-800">
            The CV Builder database migration could not be detected. Please
            check that the CV Builder SQL migration has been run in Supabase.
          </p>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
        >
          {notice}
        </div>
      )}

      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Your saved CVs
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {cvs.length} {cvs.length === 1 ? "CV" : "CVs"} saved
          </p>
        </div>
      </div>

      {cvs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl text-blue-700">
            ✎
          </div>
          <h3 className="mt-5 text-lg font-semibold text-slate-900">
            Start building your first CV
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
            Create a CV from scratch or upload an existing document to get
            started.
          </p>
          <div className="mt-6">
            <Button href="/dashboard/cv-builder/new">
              Create your first CV
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {cvs.map((cv) => (
            <article
              key={cv.id}
              className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl text-blue-700">
                  ▤
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                  {templateLabels[cv.template] || "Modern"} template
                </span>
              </div>

              <h3 className="mt-5 truncate text-lg font-semibold text-slate-900">
                {cv.title}
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Last updated {formatDate(cv.updated_at)}
              </p>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                <Button
                  href={`/dashboard/cv-builder/${cv.id}`}
                  size="sm"
                  className="flex-1"
                >
                  Open editor
                </Button>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleDuplicate(cv.id)}
                  disabled={loadingId !== null}
                >
                  {loadingId === cv.id ? "Working..." : "Duplicate"}
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-600 hover:bg-red-50 hover:text-red-700"
                  onClick={() => handleDelete(cv.id, cv.title)}
                  disabled={loadingId !== null}
                >
                  Delete
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
