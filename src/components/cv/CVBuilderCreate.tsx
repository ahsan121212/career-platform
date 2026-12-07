
"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CV_TEMPLATE_METADATA,
  type CVTemplateId,
  type CVContent,
} from "@/types/cv";
import { Button } from "@/components/ui/Button";

interface CVBuilderCreateProps {
  initialContent: CVContent;
}

type CreationMode = "scratch" | "upload";

export function CVBuilderCreate({
  initialContent,
}: CVBuilderCreateProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<CreationMode>("scratch");
  const [title, setTitle] = useState("My CV");
  const [template, setTemplate] = useState<CVTemplateId>("modern");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function createCV(
    content: CVContent,
    uploadId?: string
  ) {
    const response = await fetch("/api/cvs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        template,
        content,
        ...(uploadId ? { uploadId } : {}),
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Could not create your CV.");
    }

    const cvId = result.cv?.id ?? result.id;

    if (typeof cvId !== "string" || !cvId) {
      throw new Error("CV was created, but its ID could not be retrieved.");
    }

    router.push(`/dashboard/cv-builder/${cvId}`);
    router.refresh();
  }

  async function handleCreateFromScratch() {
    setError("");
    setNotice("");

    if (title.trim().length < 2) {
      setError("Please enter a CV title with at least 2 characters.");
      return;
    }

    setLoading(true);

    try {
      await createCV(initialContent);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create your CV.");
      setLoading(false);
    }
  }

  async function handleUpload() {
    setError("");
    setNotice("");

    if (title.trim().length < 2) {
      setError("Please enter a CV title with at least 2 characters.");
      return;
    }

    if (!selectedFile) {
      setError("Please select a PDF or DOCX file first.");
      return;
    }

    const extension = selectedFile.name.split(".").pop()?.toLowerCase();

    if (!["pdf", "docx"].includes(extension || "")) {
      setError("Only PDF and DOCX files are supported.");
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("The maximum file size is 5 MB.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const uploadResponse = await fetch("/api/cvs/upload", {
        method: "POST",
        body: formData,
      });

      const uploadResult = await uploadResponse.json();

      if (!uploadResponse.ok) {
        throw new Error(
          uploadResult.error || "Could not process the uploaded CV."
        );
      }

      const parsedContent = uploadResult.parsed?.content as
        | CVContent
        | undefined;

      if (!parsedContent) {
        throw new Error("The CV was uploaded, but its content could not be parsed.");
      }

      await createCV(parsedContent, uploadResult.uploadId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not upload your CV.");
      setLoading(false);
    }
  }

  function handleFileChange(file: File | null) {
    setSelectedFile(file);
    setError("");

    if (file) {
      const name = file.name.replace(/\.(pdf|docx)$/i, "").trim();
      if (name.length >= 2) setTitle(name.slice(0, 120));
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-8">
        <p className="text-sm font-semibold text-indigo-600">CV BUILDER</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
          Create a new CV
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Start with your profile information or upload an existing CV.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => {
            setMode("scratch");
            setError("");
          }}
          className={`rounded-2xl border p-5 text-left transition ${
            mode === "scratch"
              ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-100"
              : "border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <span className="text-2xl">✍️</span>
          <h2 className="mt-3 font-semibold text-slate-900">
            Create from scratch
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Start with your profile information and build your CV.
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setMode("upload");
            setError("");
          }}
          className={`rounded-2xl border p-5 text-left transition ${
            mode === "upload"
              ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-100"
              : "border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <span className="text-2xl">📄</span>
          <h2 className="mt-3 font-semibold text-slate-900">
            Upload existing CV
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Extract information from a PDF or Word document.
          </p>
        </button>
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <div>
          <label
            htmlFor="cv-title"
            className="block text-sm font-semibold text-slate-800"
          >
            CV title
          </label>
          <input
            id="cv-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={120}
            placeholder="e.g. Software Engineer CV"
            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div className="mt-6">
          <h3 className="text-sm font-semibold text-slate-800">
            Choose a template
          </h3>

          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {CV_TEMPLATE_METADATA.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTemplate(item.id)}
                className={`rounded-xl border p-4 text-left transition ${
                  template === item.id
                    ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-100"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <span className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">
                    {item.name}
                  </span>
                  {template === item.id && (
                    <span className="text-sm font-bold text-indigo-600">
                      ✓
                    </span>
                  )}
                </span>
                <span className="mt-2 block text-xs leading-5 text-slate-600">
                  {item.description}
                </span>
              </button>
            ))}
          </div>
        </div>

        {mode === "upload" && (
          <div className="mt-6">
            <label className="block text-sm font-semibold text-slate-800">
              Upload your CV
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="hidden"
              onChange={(event) =>
                handleFileChange(event.target.files?.[0] || null)
              }
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-2 flex w-full flex-col items-center rounded-xl border-2 border-dashed border-slate-300 px-4 py-8 text-center transition hover:border-indigo-400 hover:bg-slate-50"
            >
              <span className="text-2xl">⬆️</span>
              <span className="mt-2 text-sm font-semibold text-slate-800">
                {selectedFile ? selectedFile.name : "Choose a PDF or DOCX file"}
              </span>
              <span className="mt-1 text-xs text-slate-500">
                Maximum file size: 5 MB
              </span>
            </button>

            {selectedFile && (
              <button
                type="button"
                onClick={() => {
                  setSelectedFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                className="mt-2 text-xs font-medium text-red-600 hover:text-red-700"
              >
                Remove selected file
              </button>
            )}

            <p className="mt-3 text-xs leading-5 text-slate-500">
              Your document will be processed to extract its information.
              Please review the extracted details in the editor before using
              your CV.
            </p>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {notice && (
          <p className="mt-4 text-sm text-slate-600">{notice}</p>
        )}

        <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <Button
            href="/dashboard/cv-builder"
            variant="outline"
            disabled={loading}
          >
            Cancel
          </Button>

          <Button
            onClick={
              mode === "scratch"
                ? handleCreateFromScratch
                : handleUpload
            }
            disabled={loading}
          >
            {loading
              ? mode === "upload"
                ? "Uploading and processing..."
                : "Creating CV..."
              : mode === "upload"
                ? "Upload and continue"
                : "Create CV"}
          </Button>
        </div>
      </div>
    </div>
  );
}
