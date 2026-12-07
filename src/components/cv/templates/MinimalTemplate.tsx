import React from "react";
import {
  DescriptionBlock,
  formatDateRange,
  formatDisplayUrl,
  hasVisibleCVContent,
  type CVTemplateProps,
} from "@/components/cv/templates/shared";

export function MinimalTemplate({ content }: CVTemplateProps) {
  const { personal } = content;

  if (!hasVisibleCVContent(content)) {
    return (
      <div className="p-10 text-center text-sm text-slate-400">
        Start filling in your details on the left to preview your Minimal CV.
      </div>
    );
  }

  const contactItems = [
    personal.email,
    personal.phone,
    personal.location,
    personal.linkedin_url ? formatDisplayUrl(personal.linkedin_url) : "",
    personal.portfolio_url ? formatDisplayUrl(personal.portfolio_url) : "",
  ].filter(Boolean);

  return (
    <article className="bg-white text-slate-900 font-sans p-8 sm:p-10 space-y-7">
      {/* Minimal Header */}
      <header className="space-y-2">
        <h1 className="text-3xl font-light tracking-tight text-slate-950">
          {personal.full_name || "Your Full Name"}
        </h1>
        {personal.headline && (
          <p className="text-sm text-slate-600 font-normal">
            {personal.headline}
          </p>
        )}
        {contactItems.length > 0 && (
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500 pt-1">
            {contactItems.map((item, idx) => (
              <span key={`${item}-${idx}`}>{item}</span>
            ))}
          </div>
        )}
      </header>

      <div className="border-t border-slate-200" />

      {/* Summary */}
      {content.summary && (
        <section className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6">
          <h2 className="cv-section-heading sm:col-span-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            Summary
          </h2>
          <div className="sm:col-span-9">
            <p className="text-[12.5px] leading-relaxed text-slate-700 whitespace-pre-line">
              {content.summary}
            </p>
          </div>
        </section>
      )}

      {/* Experience */}
      {content.experience.length > 0 && (
        <section className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6">
          <h2 className="cv-section-heading sm:col-span-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            Experience
          </h2>
          <div className="sm:col-span-9 space-y-5">
            {content.experience.map((exp) => {
              const dateRange = formatDateRange(
                exp.start_date,
                exp.end_date,
                exp.is_current
              );
              return (
                <div key={exp.id} className="cv-entry space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">
                      {exp.job_title || "Role Title"}
                    </h3>
                    {dateRange && (
                      <span className="text-[11px] text-slate-400 font-mono">
                        {dateRange}
                      </span>
                    )}
                  </div>
                  {(exp.company || exp.location || exp.employment_type) && (
                    <p className="text-xs text-slate-500">
                      {[exp.company, exp.employment_type, exp.location]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  )}
                  {exp.description && (
                    <div className="pt-1">
                      <DescriptionBlock text={exp.description} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Education */}
      {content.education.length > 0 && (
        <section className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6">
          <h2 className="cv-section-heading sm:col-span-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            Education
          </h2>
          <div className="sm:col-span-9 space-y-3.5">
            {content.education.map((edu) => {
              const years = formatDateRange(
                edu.start_year,
                edu.graduation_year
              );
              return (
                <div key={edu.id} className="cv-entry space-y-0.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">
                      {[edu.degree, edu.field_of_study]
                        .filter(Boolean)
                        .join(" in ")}
                    </h3>
                    {years && (
                      <span className="text-[11px] text-slate-400 font-mono">
                        {years}
                      </span>
                    )}
                  </div>
                  {edu.institution && (
                    <p className="text-xs text-slate-600">{edu.institution}</p>
                  )}
                  {edu.description && (
                    <div className="pt-1">
                      <DescriptionBlock text={edu.description} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Skills */}
      {content.skills.length > 0 && (
        <section className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 cv-entry">
          <h2 className="cv-section-heading sm:col-span-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            Skills
          </h2>
          <div className="sm:col-span-9 text-[12.5px] leading-relaxed text-slate-700">
            {content.skills.join(", ")}
          </div>
        </section>
      )}

      {/* Projects */}
      {content.projects.length > 0 && (
        <section className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6">
          <h2 className="cv-section-heading sm:col-span-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            Projects
          </h2>
          <div className="sm:col-span-9 space-y-4">
            {content.projects.map((proj) => (
              <div key={proj.id} className="cv-entry space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">
                    {proj.name}
                    {proj.role && (
                      <span className="font-normal text-slate-500">
                        {" "}
                        · {proj.role}
                      </span>
                    )}
                  </h3>
                  {proj.url && (
                    <span className="text-[11px] text-slate-400">
                      {formatDisplayUrl(proj.url)}
                    </span>
                  )}
                </div>
                {proj.technologies.length > 0 && (
                  <p className="text-[11.5px] text-slate-500">
                    {proj.technologies.join(" / ")}
                  </p>
                )}
                {proj.description && <DescriptionBlock text={proj.description} />}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Certifications */}
      {content.certifications.length > 0 && (
        <section className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6">
          <h2 className="cv-section-heading sm:col-span-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            Certifications
          </h2>
          <div className="sm:col-span-9 space-y-2 text-xs">
            {content.certifications.map((cert) => {
              const dates = formatDateRange(
                cert.issue_date,
                cert.expiration_date
              );
              return (
                <div
                  key={cert.id}
                  className="cv-entry flex flex-wrap justify-between gap-2"
                >
                  <span className="text-slate-800">
                    <strong className="font-semibold">{cert.name}</strong>
                    {cert.issuing_organization &&
                      ` · ${cert.issuing_organization}`}
                  </span>
                  {dates && (
                    <span className="text-slate-400 font-mono">{dates}</span>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Languages */}
      {content.languages.length > 0 && (
        <section className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 cv-entry">
          <h2 className="cv-section-heading sm:col-span-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            Languages
          </h2>
          <div className="sm:col-span-9 text-xs text-slate-700">
            {content.languages
              .map((l) =>
                l.proficiency ? `${l.language} (${l.proficiency})` : l.language
              )
              .join(" · ")}
          </div>
        </section>
      )}

      {/* Additional Sections */}
      {content.additional_sections.map((section) => {
        const validItems = section.items.filter(
          (i) => i.title || i.subtitle || i.description
        );
        if (validItems.length === 0) return null;
        return (
          <section
            key={section.id}
            className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6"
          >
            <h2 className="cv-section-heading sm:col-span-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
              {section.title || section.type}
            </h2>
            <div className="sm:col-span-9 space-y-2 text-xs">
              {validItems.map((item) => (
                <div key={item.id} className="cv-entry space-y-0.5">
                  <div className="flex flex-wrap justify-between gap-2">
                    <span className="text-slate-900 font-semibold">
                      {item.title}
                      {item.subtitle && (
                        <span className="font-normal text-slate-500">
                          {" "}
                          · {item.subtitle}
                        </span>
                      )}
                    </span>
                    {item.date && (
                      <span className="text-slate-400 font-mono">
                        {item.date}
                      </span>
                    )}
                  </div>
                  {item.description && (
                    <DescriptionBlock text={item.description} />
                  )}
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </article>
  );
}
