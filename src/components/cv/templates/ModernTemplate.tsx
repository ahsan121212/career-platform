import React from "react";
import {
  DescriptionBlock,
  formatDateRange,
  formatDisplayUrl,
  hasVisibleCVContent,
  type CVTemplateProps,
} from "@/components/cv/templates/shared";

export function ModernTemplate({ content }: CVTemplateProps) {
  const { personal } = content;

  if (!hasVisibleCVContent(content)) {
    return (
      <div className="p-10 text-center text-sm text-slate-400">
        Start filling in your details on the left to preview your Modern CV.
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
    <article className="bg-white text-slate-900 font-sans p-8 sm:p-10 space-y-6">
      {/* Header */}
      <header className="border-l-4 border-blue-600 pl-4 space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          {personal.full_name || "Your Full Name"}
        </h1>
        {personal.headline && (
          <p className="text-sm font-semibold text-blue-700">
            {personal.headline}
          </p>
        )}
        {contactItems.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-slate-600 pt-1">
            {contactItems.map((item, idx) => (
              <React.Fragment key={`${item}-${idx}`}>
                {idx > 0 && <span className="text-slate-300">•</span>}
                <span>{item}</span>
              </React.Fragment>
            ))}
          </div>
        )}
      </header>

      {/* Summary */}
      {content.summary && (
        <section className="space-y-2">
          <h2 className="cv-section-heading text-xs font-bold uppercase tracking-widest text-blue-700 border-b border-slate-200 pb-1">
            Professional Summary
          </h2>
          <p className="text-[12.5px] leading-relaxed text-slate-700 whitespace-pre-line">
            {content.summary}
          </p>
        </section>
      )}

      {/* Work Experience */}
      {content.experience.length > 0 && (
        <section className="space-y-3">
          <h2 className="cv-section-heading text-xs font-bold uppercase tracking-widest text-blue-700 border-b border-slate-200 pb-1">
            Work Experience
          </h2>
          <div className="space-y-4">
            {content.experience.map((exp) => {
              const dateRange = formatDateRange(
                exp.start_date,
                exp.end_date,
                exp.is_current
              );
              return (
                <div key={exp.id} className="cv-entry space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900">
                      {exp.job_title || "Role Title"}
                      {exp.company && (
                        <span className="font-semibold text-slate-700">
                          {" "}
                          · {exp.company}
                        </span>
                      )}
                    </h3>
                    {dateRange && (
                      <span className="text-[11.5px] font-medium text-slate-500">
                        {dateRange}
                      </span>
                    )}
                  </div>
                  {(exp.location || exp.employment_type) && (
                    <p className="text-[11.5px] text-slate-500">
                      {[exp.employment_type, exp.location]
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
        <section className="space-y-3">
          <h2 className="cv-section-heading text-xs font-bold uppercase tracking-widest text-blue-700 border-b border-slate-200 pb-1">
            Education
          </h2>
          <div className="space-y-3">
            {content.education.map((edu) => {
              const years = formatDateRange(
                edu.start_year,
                edu.graduation_year
              );
              return (
                <div key={edu.id} className="cv-entry space-y-0.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900">
                      {[edu.degree, edu.field_of_study]
                        .filter(Boolean)
                        .join(" in ") || "Degree"}
                    </h3>
                    {years && (
                      <span className="text-[11.5px] font-medium text-slate-500">
                        {years}
                      </span>
                    )}
                  </div>
                  {edu.institution && (
                    <p className="text-xs font-medium text-slate-700">
                      {edu.institution}
                    </p>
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
        <section className="space-y-2.5 cv-entry">
          <h2 className="cv-section-heading text-xs font-bold uppercase tracking-widest text-blue-700 border-b border-slate-200 pb-1">
            Skills
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {content.skills.map((skill) => (
              <span
                key={skill}
                className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-800 border border-slate-200/80 text-[11.5px] font-medium"
              >
                {skill}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {content.projects.length > 0 && (
        <section className="space-y-3">
          <h2 className="cv-section-heading text-xs font-bold uppercase tracking-widest text-blue-700 border-b border-slate-200 pb-1">
            Projects
          </h2>
          <div className="space-y-3">
            {content.projects.map((proj) => (
              <div key={proj.id} className="cv-entry space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    {proj.name || "Project"}
                    {proj.role && (
                      <span className="font-normal text-slate-600">
                        {" "}
                        — {proj.role}
                      </span>
                    )}
                  </h3>
                  {proj.url && (
                    <span className="text-[11px] text-blue-700">
                      {formatDisplayUrl(proj.url)}
                    </span>
                  )}
                </div>
                {proj.technologies.length > 0 && (
                  <p className="text-[11.5px] text-slate-500 font-medium">
                    Technologies: {proj.technologies.join(", ")}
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
        <section className="space-y-2.5">
          <h2 className="cv-section-heading text-xs font-bold uppercase tracking-widest text-blue-700 border-b border-slate-200 pb-1">
            Certifications
          </h2>
          <div className="space-y-2">
            {content.certifications.map((cert) => {
              const dates = formatDateRange(
                cert.issue_date,
                cert.expiration_date
              );
              return (
                <div
                  key={cert.id}
                  className="cv-entry flex flex-wrap items-baseline justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-bold text-slate-900">
                      {cert.name}
                    </span>
                    {cert.issuing_organization && (
                      <span className="text-slate-600">
                        {" "}
                        · {cert.issuing_organization}
                      </span>
                    )}
                  </div>
                  {dates && (
                    <span className="text-[11.5px] text-slate-500">{dates}</span>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Languages */}
      {content.languages.length > 0 && (
        <section className="space-y-2 cv-entry">
          <h2 className="cv-section-heading text-xs font-bold uppercase tracking-widest text-blue-700 border-b border-slate-200 pb-1">
            Languages
          </h2>
          <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-700">
            {content.languages.map((lang) => (
              <div key={lang.id}>
                <span className="font-semibold text-slate-900">
                  {lang.language}
                </span>
                {lang.proficiency && (
                  <span className="text-slate-500"> ({lang.proficiency})</span>
                )}
              </div>
            ))}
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
          <section key={section.id} className="space-y-2.5">
            <h2 className="cv-section-heading text-xs font-bold uppercase tracking-widest text-blue-700 border-b border-slate-200 pb-1">
              {section.title || section.type}
            </h2>
            <div className="space-y-2">
              {validItems.map((item) => (
                <div key={item.id} className="cv-entry space-y-0.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                    <div>
                      <span className="font-bold text-slate-900">
                        {item.title}
                      </span>
                      {item.subtitle && (
                        <span className="text-slate-600">
                          {" "}
                          · {item.subtitle}
                        </span>
                      )}
                    </div>
                    {item.date && (
                      <span className="text-[11.5px] text-slate-500">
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
