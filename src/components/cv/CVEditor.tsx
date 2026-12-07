
"use client";

import React, { useState } from "react";
import { AIWritingAssistant } from "@/components/cv/AIWritingAssistant";
import { useRouter } from "next/navigation";
import type {
  CVContent,
  CVTemplateId,
  CVExperienceItem,
  CVEducationItem,
  CVProjectItem,
  CVCertificationItem,
  CVLanguageItem,
  CVAdditionalSection,
  CVAdditionalItem,
} from "@/types/cv";
import { CVTemplateRenderer } from "@/components/cv/templates/CVTemplateRenderer";
import { createCVItemId } from "@/lib/cv/defaults";
import { Button } from "@/components/ui/Button";
import {
  CVPrintPortal,
  triggerCVPdfExport,
} from "@/components/cv/CVPrintPortal";

interface CVEditorProps {
  initialCV: {
    id: string;
    title: string;
    template: CVTemplateId;
    content: CVContent;
  };
}

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      <input
        className={inputClass}
        type={type}
        value={value || ""}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
  rows = 4,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      <textarea
        className={`${inputClass} resize-y`}
        rows={rows}
        value={value || ""}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function SectionHeading({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-5">
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      {description && (
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      )}
    </div>
  );
}

export function CVEditor({ initialCV }: CVEditorProps) {
  const router = useRouter();

  const [title, setTitle] = useState(initialCV.title);
  const [template, setTemplate] = useState<CVTemplateId>(
    initialCV.template
  );
  const [content, setContent] = useState<CVContent>(initialCV.content);
  const [activeSection, setActiveSection] = useState("personal");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const updatePersonal = (
    field: keyof CVContent["personal"],
    value: string
  ) => {
    setContent((current) => ({
      ...current,
      personal: { ...current.personal, [field]: value },
    }));
  };

  const updateExperience = (
    id: string,
    updates: Partial<CVExperienceItem>
  ) => {
    setContent((current) => ({
      ...current,
      experience: current.experience.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      ),
    }));
  };

  const updateEducation = (
    id: string,
    updates: Partial<CVEducationItem>
  ) => {
    setContent((current) => ({
      ...current,
      education: current.education.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      ),
    }));
  };

  const updateProject = (
    id: string,
    updates: Partial<CVProjectItem>
  ) => {
    setContent((current) => ({
      ...current,
      projects: current.projects.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      ),
    }));
  };

  const updateCertification = (
    id: string,
    updates: Partial<CVCertificationItem>
  ) => {
    setContent((current) => ({
      ...current,
      certifications: current.certifications.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      ),
    }));
  };

  const updateLanguage = (
    id: string,
    updates: Partial<CVLanguageItem>
  ) => {
    setContent((current) => ({
      ...current,
      languages: current.languages.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      ),
    }));
  };

  const addExperience = () => {
    setContent((current) => ({
      ...current,
      experience: [
        ...current.experience,
        {
          id: createCVItemId(),
          job_title: "",
          company: "",
          location: "",
          employment_type: "Full-time",
          start_date: "",
          end_date: "",
          is_current: false,
          description: "",
        },
      ],
    }));
  };

  const addEducation = () => {
    setContent((current) => ({
      ...current,
      education: [
        ...current.education,
        {
          id: createCVItemId(),
          institution: "",
          degree: "",
          field_of_study: "",
          start_year: "",
          graduation_year: "",
          description: "",
        },
      ],
    }));
  };

  const addProject = () => {
    setContent((current) => ({
      ...current,
      projects: [
        ...current.projects,
        {
          id: createCVItemId(),
          name: "",
          role: "",
          description: "",
          technologies: [],
          url: "",
        },
      ],
    }));
  };

  const addCertification = () => {
    setContent((current) => ({
      ...current,
      certifications: [
        ...current.certifications,
        {
          id: createCVItemId(),
          name: "",
          issuing_organization: "",
          issue_date: "",
          expiration_date: "",
          credential_url: "",
        },
      ],
    }));
  };

  const addLanguage = () => {
    setContent((current) => ({
      ...current,
      languages: [
        ...current.languages,
        {
          id: createCVItemId(),
          language: "",
          proficiency: "Intermediate",
        },
      ],
    }));
  };

  const addAdditionalSection = () => {
    const newSection: CVAdditionalSection = {
      id: createCVItemId(),
      type: "custom",
      title: "Additional Information",
      items: [],
    };

    setContent((current) => ({
      ...current,
      additional_sections: [...current.additional_sections, newSection],
    }));
  };

  const updateAdditionalSection = (
    id: string,
    updates: Partial<CVAdditionalSection>
  ) => {
    setContent((current) => ({
      ...current,
      additional_sections: current.additional_sections.map((section) =>
        section.id === id ? { ...section, ...updates } : section
      ),
    }));
  };

  const addAdditionalItem = (sectionId: string) => {
    const newItem: CVAdditionalItem = {
      id: createCVItemId(),
      title: "",
      subtitle: "",
      date: "",
      description: "",
    };

    setContent((current) => ({
      ...current,
      additional_sections: current.additional_sections.map((section) =>
        section.id === sectionId
          ? { ...section, items: [...section.items, newItem] }
          : section
      ),
    }));
  };

  const updateAdditionalItem = (
    sectionId: string,
    itemId: string,
    updates: Partial<CVAdditionalItem>
  ) => {
    setContent((current) => ({
      ...current,
      additional_sections: current.additional_sections.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              items: section.items.map((item) =>
                item.id === itemId ? { ...item, ...updates } : item
              ),
            }
          : section
      ),
    }));
  };

  const removeItem = (
    section: keyof Pick<
      CVContent,
      | "experience"
      | "education"
      | "projects"
      | "certifications"
      | "languages"
    >,
    id: string
  ) => {
    setContent((current) => ({
      ...current,
      [section]: current[section].filter((item) => item.id !== id),
    }));
  };

  const saveCV = async () => {
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`/api/cvs/${initialCV.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, template, content }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to save your CV.");
      }

      setMessage("Your CV has been saved successfully.");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  const sections = [
    { id: "personal", label: "Personal Information" },
    { id: "summary", label: "Professional Summary" },
    { id: "experience", label: "Work Experience" },
    { id: "education", label: "Education" },
    { id: "skills", label: "Skills" },
    { id: "projects", label: "Projects" },
    { id: "certifications", label: "Certifications" },
    { id: "languages", label: "Languages" },
    { id: "additional", label: "Additional Sections" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-indigo-600">CV BUILDER</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Edit your CV
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Update your information and see how your CV looks.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            href="/dashboard/cv-builder"
            variant="outline"
            size="md"
          >
            Back to CVs
          </Button>

          <Button
            onClick={() => triggerCVPdfExport(title)}
            variant="outline"
            size="md"
          >
            Export PDF
          </Button>

          <Button
            onClick={saveCV}
            disabled={saving}
            variant="primary"
            size="md"
          >
            {saving ? "Saving..." : "Save CV"}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(420px,0.95fr)]">
        <div className="min-w-0 space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <Field
              label="CV title"
              value={title}
              onChange={setTitle}
              placeholder="My Professional CV"
            />

            <div className="mt-5">
              <span className={labelClass}>Choose a template</span>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ["modern", "Modern"],
                    ["professional", "Professional"],
                    ["minimal", "Minimal"],
                  ] as [CVTemplateId, string][]
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTemplate(id)}
                    className={`rounded-lg border px-3 py-3 text-sm font-medium transition ${
                      template === id
                        ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                        : "border-slate-200 text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <AIWritingAssistant
            content={content}
            onApplySummary={(value) =>
              setContent((current) => ({
                ...current,
                summary: value,
              }))
            }
            onApplyExperience={(id, value) =>
              updateExperience(id, { description: value })
            }
            onApplySkills={(skills) =>
              setContent((current) => ({
                ...current,
                skills: Array.from(
                  new Set([...current.skills, ...skills])
                ),
              }))
            }
          />

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex gap-2 overflow-x-auto border-b border-slate-200 p-3">
              {sections.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => setActiveSection(section.id)}
                  className={`shrink-0 rounded-lg px-3 py-2 text-xs font-medium transition ${
                    activeSection === section.id
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {section.label}
                </button>
              ))}
            </div>

            <div className="space-y-5 p-5">
              {activeSection === "personal" && (
                <>
                  <SectionHeading
                    title="Personal Information"
                    description="Add your contact details and professional headline."
                  />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                      label="Full name"
                      value={content.personal.full_name}
                      onChange={(v) => updatePersonal("full_name", v)}
                      placeholder="Your full name"
                    />
                    <Field
                      label="Professional headline"
                      value={content.personal.headline}
                      onChange={(v) => updatePersonal("headline", v)}
                      placeholder="e.g. Software Engineer"
                    />
                    <Field
                      label="Email"
                      value={content.personal.email}
                      onChange={(v) => updatePersonal("email", v)}
                      type="email"
                    />
                    <Field
                      label="Phone"
                      value={content.personal.phone}
                      onChange={(v) => updatePersonal("phone", v)}
                      placeholder="+92..."
                    />
                    <Field
                      label="Location"
                      value={content.personal.location}
                      onChange={(v) => updatePersonal("location", v)}
                      placeholder="City, Country"
                    />
                    <Field
                      label="LinkedIn URL"
                      value={content.personal.linkedin_url}
                      onChange={(v) => updatePersonal("linkedin_url", v)}
                      placeholder="https://linkedin.com/in/..."
                    />
                    <Field
                      label="Portfolio URL"
                      value={content.personal.portfolio_url}
                      onChange={(v) => updatePersonal("portfolio_url", v)}
                      placeholder="https://..."
                    />
                  </div>
                </>
              )}

              {activeSection === "summary" && (
                <>
                  <SectionHeading
                    title="Professional Summary"
                    description="Write a short introduction highlighting your background and strengths."
                  />
                  <TextAreaField
                    label="Summary"
                    value={content.summary}
                    onChange={(v) =>
                      setContent((current) => ({
                        ...current,
                        summary: v,
                      }))
                    }
                    placeholder="Write a concise professional summary..."
                    rows={7}
                  />
                </>
              )}

              {activeSection === "experience" && (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <SectionHeading
                      title="Work Experience"
                      description="Add your employment and relevant work history."
                    />
                    <Button onClick={addExperience} size="sm">
                      + Add
                    </Button>
                  </div>

                  {content.experience.map((item, index) => (
                    <div
                      key={item.id}
                      className="space-y-4 rounded-xl border border-slate-200 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-slate-800">
                          Experience {index + 1}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeItem("experience", item.id)}
                          className="text-sm text-red-600 hover:underline"
                        >
                          Remove
                        </button>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field
                          label="Job title"
                          value={item.job_title}
                          onChange={(v) =>
                            updateExperience(item.id, { job_title: v })
                          }
                        />
                        <Field
                          label="Company"
                          value={item.company}
                          onChange={(v) =>
                            updateExperience(item.id, { company: v })
                          }
                        />
                        <Field
                          label="Location"
                          value={item.location}
                          onChange={(v) =>
                            updateExperience(item.id, { location: v })
                          }
                        />
                        <label>
                          <span className={labelClass}>Employment type</span>
                          <select
                            className={inputClass}
                            value={item.employment_type}
                            onChange={(e) =>
                              updateExperience(item.id, {
                                employment_type: e.target.value as CVExperienceItem["employment_type"],
                              })
                            }
                          >
                            {[
                              "Full-time",
                              "Part-time",
                              "Internship",
                              "Contract",
                              "Freelance",
                              "Apprenticeship",
                            ].map((value) => (
                              <option key={value}>{value}</option>
                            ))}
                          </select>
                        </label>
                        <Field
                          label="Start date"
                          value={item.start_date}
                          onChange={(v) =>
                            updateExperience(item.id, { start_date: v })
                          }
                          placeholder="e.g. Jan 2024"
                        />
                        <Field
                          label="End date"
                          value={item.end_date}
                          onChange={(v) =>
                            updateExperience(item.id, { end_date: v })
                          }
                          placeholder="e.g. Present"
                        />
                      </div>

                      <label className="flex items-center gap-2 text-sm text-slate-600">
                        <input
                          type="checkbox"
                          checked={item.is_current}
                          onChange={(e) =>
                            updateExperience(item.id, {
                              is_current: e.target.checked,
                            })
                          }
                        />
                        I currently work here
                      </label>

                      <TextAreaField
                        label="Responsibilities and achievements"
                        value={item.description}
                        onChange={(v) =>
                          updateExperience(item.id, { description: v })
                        }
                        placeholder="Add responsibilities or achievements. Use a new line for each bullet."
                      />
                    </div>
                  ))}

                  {content.experience.length === 0 && (
                    <p className="rounded-lg bg-slate-50 p-5 text-sm text-slate-500">
                      No experience added yet. Use Add to create an entry.
                    </p>
                  )}
                </>
              )}

              {activeSection === "education" && (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <SectionHeading title="Education" />
                    <Button onClick={addEducation} size="sm">
                      + Add
                    </Button>
                  </div>

                  {content.education.map((item, index) => (
                    <div
                      key={item.id}
                      className="space-y-4 rounded-xl border border-slate-200 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-slate-800">
                          Education {index + 1}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeItem("education", item.id)}
                          className="text-sm text-red-600 hover:underline"
                        >
                          Remove
                        </button>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field
                          label="Institution"
                          value={item.institution}
                          onChange={(v) =>
                            updateEducation(item.id, { institution: v })
                          }
                        />
                        <Field
                          label="Degree"
                          value={item.degree}
                          onChange={(v) =>
                            updateEducation(item.id, { degree: v })
                          }
                        />
                        <Field
                          label="Field of study"
                          value={item.field_of_study}
                          onChange={(v) =>
                            updateEducation(item.id, { field_of_study: v })
                          }
                        />
                        <Field
                          label="Start year"
                          value={item.start_year}
                          onChange={(v) =>
                            updateEducation(item.id, { start_year: v })
                          }
                          placeholder="2022"
                        />
                        <Field
                          label="Graduation year"
                          value={item.graduation_year}
                          onChange={(v) =>
                            updateEducation(item.id, { graduation_year: v })
                          }
                          placeholder="2026"
                        />
                      </div>

                      <TextAreaField
                        label="Additional details"
                        value={item.description}
                        onChange={(v) =>
                          updateEducation(item.id, { description: v })
                        }
                        rows={2}
                      />
                    </div>
                  ))}
                </>
              )}

              {activeSection === "skills" && (
                <>
                  <SectionHeading
                    title="Skills"
                    description="Separate skills with commas. They will appear as individual items in your CV."
                  />
                  <TextAreaField
                    label="Your skills"
                    value={content.skills.join(", ")}
                    onChange={(v) =>
                      setContent((current) => ({
                        ...current,
                        skills: Array.from(
                          new Set(
                            v.split(",")
                              .map((skill) => skill.trim())
                              .filter(Boolean)
                          )
                        ),
                      }))
                    }
                    placeholder="Communication, Project Management, JavaScript..."
                    rows={5}
                  />
                </>
              )}

              {activeSection === "projects" && (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <SectionHeading title="Projects" />
                    <Button onClick={addProject} size="sm">
                      + Add
                    </Button>
                  </div>

                  {content.projects.map((item, index) => (
                    <div
                      key={item.id}
                      className="space-y-4 rounded-xl border border-slate-200 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-slate-800">
                          Project {index + 1}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeItem("projects", item.id)}
                          className="text-sm text-red-600 hover:underline"
                        >
                          Remove
                        </button>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field
                          label="Project name"
                          value={item.name}
                          onChange={(v) =>
                            updateProject(item.id, { name: v })
                          }
                        />
                        <Field
                          label="Your role"
                          value={item.role}
                          onChange={(v) =>
                            updateProject(item.id, { role: v })
                          }
                        />
                        <Field
                          label="Project URL"
                          value={item.url}
                          onChange={(v) =>
                            updateProject(item.id, { url: v })
                          }
                        />
                        <Field
                          label="Technologies (comma separated)"
                          value={item.technologies.join(", ")}
                          onChange={(v) =>
                            updateProject(item.id, {
                              technologies: v
                                .split(",")
                                .map((x) => x.trim())
                                .filter(Boolean),
                            })
                          }
                        />
                      </div>

                      <TextAreaField
                        label="Description"
                        value={item.description}
                        onChange={(v) =>
                          updateProject(item.id, { description: v })
                        }
                      />
                    </div>
                  ))}
                </>
              )}

              {activeSection === "certifications" && (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <SectionHeading title="Certifications" />
                    <Button onClick={addCertification} size="sm">
                      + Add
                    </Button>
                  </div>

                  {content.certifications.map((item, index) => (
                    <div
                      key={item.id}
                      className="space-y-4 rounded-xl border border-slate-200 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-slate-800">
                          Certification {index + 1}
                        </h3>
                        <button
                          type="button"
                          onClick={() =>
                            removeItem("certifications", item.id)
                          }
                          className="text-sm text-red-600 hover:underline"
                        >
                          Remove
                        </button>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field
                          label="Certification name"
                          value={item.name}
                          onChange={(v) =>
                            updateCertification(item.id, { name: v })
                          }
                        />
                        <Field
                          label="Issuing organization"
                          value={item.issuing_organization}
                          onChange={(v) =>
                            updateCertification(item.id, {
                              issuing_organization: v,
                            })
                          }
                        />
                        <Field
                          label="Issue date"
                          value={item.issue_date}
                          onChange={(v) =>
                            updateCertification(item.id, { issue_date: v })
                          }
                        />
                        <Field
                          label="Expiration date"
                          value={item.expiration_date}
                          onChange={(v) =>
                            updateCertification(item.id, {
                              expiration_date: v,
                            })
                          }
                        />
                        <Field
                          label="Credential URL"
                          value={item.credential_url}
                          onChange={(v) =>
                            updateCertification(item.id, {
                              credential_url: v,
                            })
                          }
                        />
                      </div>
                    </div>
                  ))}
                </>
              )}

              {activeSection === "languages" && (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <SectionHeading title="Languages" />
                    <Button onClick={addLanguage} size="sm">
                      + Add
                    </Button>
                  </div>

                  {content.languages.map((item, index) => (
                    <div
                      key={item.id}
                      className="grid gap-3 rounded-xl border border-slate-200 p-4 sm:grid-cols-[1fr_1fr_auto]"
                    >
                      <Field
                        label={`Language ${index + 1}`}
                        value={item.language}
                        onChange={(v) =>
                          updateLanguage(item.id, { language: v })
                        }
                      />
                      <label>
                        <span className={labelClass}>Proficiency</span>
                        <select
                          className={inputClass}
                          value={item.proficiency}
                          onChange={(e) =>
                            updateLanguage(item.id, {
                              proficiency: e.target.value as CVLanguageItem["proficiency"],
                            })
                          }
                        >
                          {[
                            "Native",
                            "Fluent",
                            "Advanced",
                            "Intermediate",
                            "Basic",
                          ].map((value) => (
                            <option key={value}>{value}</option>
                          ))}
                        </select>
                      </label>
                      <button
                        type="button"
                        onClick={() => removeItem("languages", item.id)}
                        className="self-end pb-2 text-sm text-red-600 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </>
              )}

              {activeSection === "additional" && (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <SectionHeading
                      title="Additional Sections"
                      description="Add awards, volunteer work, publications or other relevant information."
                    />
                    <Button onClick={addAdditionalSection} size="sm">
                      + Add Section
                    </Button>
                  </div>

                  {content.additional_sections.map((section) => (
                    <div
                      key={section.id}
                      className="space-y-4 rounded-xl border border-slate-200 p-4"
                    >
                      <div className="flex items-end gap-3">
                        <div className="flex-1">
                          <Field
                            label="Section title"
                            value={section.title}
                            onChange={(v) =>
                              updateAdditionalSection(section.id, {
                                title: v,
                              })
                            }
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setContent((current) => ({
                              ...current,
                              additional_sections:
                                current.additional_sections.filter(
                                  (s) => s.id !== section.id
                                ),
                            }))
                          }
                          className="pb-2 text-sm text-red-600 hover:underline"
                        >
                          Remove
                        </button>
                      </div>

                      {section.items.map((item, index) => (
                        <div
                          key={item.id}
                          className="space-y-3 rounded-lg bg-slate-50 p-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">
                              Item {index + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateAdditionalSection(section.id, {
                                  items: section.items.filter(
                                    (i) => i.id !== item.id
                                  ),
                                })
                              }
                              className="text-xs text-red-600 hover:underline"
                            >
                              Remove
                            </button>
                          </div>

                          <div className="grid gap-3 sm:grid-cols-2">
                            <Field
                              label="Title"
                              value={item.title}
                              onChange={(v) =>
                                updateAdditionalItem(section.id, item.id, {
                                  title: v,
                                })
                              }
                            />
                            <Field
                              label="Organization / subtitle"
                              value={item.subtitle}
                              onChange={(v) =>
                                updateAdditionalItem(section.id, item.id, {
                                  subtitle: v,
                                })
                              }
                            />
                            <Field
                              label="Date"
                              value={item.date}
                              onChange={(v) =>
                                updateAdditionalItem(section.id, item.id, {
                                  date: v,
                                })
                              }
                            />
                          </div>

                          <TextAreaField
                            label="Description"
                            value={item.description}
                            onChange={(v) =>
                              updateAdditionalItem(section.id, item.id, {
                                description: v,
                              })
                            }
                            rows={2}
                          />
                        </div>
                      ))}

                      <button
                        type="button"
                        onClick={() => addAdditionalItem(section.id)}
                        className="text-sm font-medium text-indigo-600 hover:underline"
                      >
                        + Add item
                      </button>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {message && (
            <p className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
              {message}
            </p>
          )}

          <div className="flex justify-end">
            <Button onClick={saveCV} disabled={saving} size="lg">
              {saving ? "Saving..." : "Save CV"}
            </Button>
          </div>
        </div>

        <div className="min-w-0">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">Live Preview</h2>
              <p className="text-xs text-slate-500">
                Updates as you edit your information
              </p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-600">
              {template}
            </span>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-200 p-2 sm:p-4 xl:sticky xl:top-5">
            <div className="mx-auto max-w-[794px] overflow-hidden bg-white shadow-lg">
              <CVTemplateRenderer
                template={template}
                content={content}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Renders the current editor content in the print-only portal */}
      <CVPrintPortal template={template} content={content} />
    </div>
  );
}
