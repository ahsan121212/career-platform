import React from "react";
import {
  DescriptionBlock,
  formatDateRange,
  formatDisplayUrl,
  hasVisibleCVContent,
  type CVTemplateProps,
} from "@/components/cv/templates/shared";

export function ProfessionalTemplate({ content }: CVTemplateProps) {
  const { personal } = content;

  if (!hasVisibleCVContent(content)) {
    return (
      <div className="p-10 text-center text-sm text-slate-400">
        Start filling in your details on the left to preview your Professional CV.
      </div>
    );
  }

  const contactItems = [
    personal.location,
    personal.phone,
    personal.email,
    personal.linkedin_url ? formatDisplayUrl(personal.linkedin_url) : "",
    personal.portfolio_url ? formatDisplayUrl(personal.portfolio_url) : "",
  ].filter(Boolean);

  return (
    <article className="bg-white text-slate-900 p-8 sm:p-10 space-y-5 font-serif">
      {/* Classic Centered Header */}
      <header className="text-center border-b-2 border-slate-900 pb-4 space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-wide uppercase text-slate-950">
          {personal.full_name || "Your Full Name"}
        </h1>
        {personal.headline && (
          <p className="text-sm font-sans font-medium text-slate-700">
            {personal.headline}
          </p>
        )}
        {contactItems.length > 0 && (
          <p className="text-[11.5px] font-sans text-slate-600 pt-1">
            {contactItems.join("  |  ")}
          </p>
        )}
      </header>

      {/* Summary */}
      {content.summary && (
        <section className="space-y-1.5">
          <h2 className="cv-section-heading text-xs font-sans font-bold uppercase tracking-widest text-slate-900 border-b border-slate-400 pb-0.5">
            Executive Summary
          </h2>
          <p className="text-[12.5px] font-sans leading-relaxed text-slate-800 whitespace-pre-line">
            {content.summary}
          </p>
        </section>
      )}

      {/* Work Experience */}
      {content.experience.length > 0 && (
        <section className="space-y-3">
          <h2 className="cv-section-heading text-xs font-sans font-bold uppercase tracking-widest text-slate-900 border-b border-slate-400 pb-0.5">
            Professional Experience
          </h2>
          <div className="space-y-3.5 font-sans">
            {content.experience.map((exp) => {
              const dateRange = formatDateRange(
                exp.start_date,
                exp.end_date,
                exp.is_current
              );
              return (
                <div key={exp.id} className="cv-entry space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-[13.5px] font-bold text-slate-950">
                      {exp.company || "Company"}
                      {exp.location && (
                        <span className="font-normal text-slate-600">
                          , {exp.location}
                        </span>
                      )}
                    </h3>
                    {dateRange && (
                      <span className="text-[11.5px] font-semibold text-slate-700">
                        {dateRange}
                      </span>
                    )}
                  </div>
                  <p className="text-xs italic text-slate-700">
                    {[exp.job_title, exp.employment_type]
                      .filter(Boolean)
                      .join(" — ")}
                  </p>
                  {exp.description && (
                    <div className="pt-0.5">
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
        <section className="space-y-2.5">
          <h2 className="cv-section-heading text-xs font-sans font-bold uppercase tracking-widest text-slate-900 border-b border-slate-400 pb-0.5">
            Education
          </h2>
          <div className="space-y-2.5 font-sans">
            {content.education.map((edu) => {
              const years = formatDateRange(
                edu.start_year,
                edu.graduation_year
              );
              return (
                <div key={edu.id} className="cv-entry space-y-0.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-[13.5px] font-bold text-slate-950">
                      {edu.institution || "Institution"}
                    </h3>
                    {years && (
                      <span className="text-[11.5px] font-semibold text-slate-700">
                        {years}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-800">
                    {[edu.degree, edu.field_of_study]
                      .filter(Boolean)
                      .join(" in ")}
                  </p>
                  {edu.description && (
                    <DescriptionBlock text={edu.description} />
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Skills */}
      {content.skills.length > 0 && (
        <section className="space-y-1.5 cv-entry">
          <h2 className="cv-section-heading text-xs font-sans font-bold uppercase tracking-widest text-slate-900 border-b border-slate-400 pb-0.5">
            Core Competencies & Skills
          </h2>
          <p className="text-[12.5px] font-sans leading-relaxed text-slate-800">
            {content.skills.join(" • ")}
          </p>
        </section>
      )}

      {/* Projects */}
      {content.projects.length > 0 && (
        <section className="space-y-2.5">
          <h2 className="cv-section-heading text-xs font-sans font-bold uppercase tracking-widest text-slate-900 border-b border-slate-400 pb-0.5">
            Selected Projects
          </h2>
          <div className="space-y-2.5 font-sans">
            {content.projects.map((proj) => (
              <div key={proj.id} className="cv-entry space-y-0.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-[13px] font-bold text-slate-950">
                    {proj.name}
                    {proj.role && (
                      <span className="font-normal text-slate-700">
                        {" "}
                        ({proj.role})
                      </span>
                    )}
                  </h3>
                  {proj.url && (
                    <span className="text-[11px] text-slate-600">
                      {formatDisplayUrl(proj.url)}
                    </span>
                  )}
                </div>
                {proj.technologies.length > 0 && (
                  <p className="text-[11.5px] text-slate-600 italic">
                    Tools: {proj.technologies.join(", ")}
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
        <section className="space-y-2">
          <h2 className="cv-section-heading text-xs font-sans font-bold uppercase tracking-widest text-slate-900 border-b border-slate-400 pb-0.5">
            Certifications
          </h2>
          <div className="space-y-1.5 font-sans text-xs">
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
                  <span>
                    <strong className="text-slate-950">{cert.name}</strong>
                    {cert.issuing_organization &&
                      ` — ${cert.issuing_organization}`}
                  </span>
                  {dates && <span className="text-slate-600">{dates}</span>}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Languages */}
      {content.languages.length > 0 && (
        <section className="space-y-1.5 cv-entry">
          <h2 className="cv-section-heading text-xs font-sans font-bold uppercase tracking-widest text-slate-900 border-b border-slate-400 pb-0.5">
            Languages
          </h2>
          <p className="text-xs font-sans text-slate-800">
            {content.languages
              .map((l) =>
                l.proficiency ? `${l.language} (${l.proficiency})` : l.language
              )
              .join(" • ")}
          </p>
        </section>
      )}

      {/* Additional Sections */}
      {content.additional_sections.map((section) => {
        const validItems = section.items.filter(
          (i) => i.title || i.subtitle || i.description
        );
        if (validItems.length === 0) return null;
        return (
          <section key={section.id} className="space-y-2">
            <h2 className="cv-section-heading text-xs font-sans font-bold uppercase tracking-widest text-slate-900 border-b border-slate-400 pb-0.5">
              {section.title || section.type}
            </h2>
            <div className="space-y-1.5 font-sans text-xs">
              {validItems.map((item) => (
                <div key={item.id} className="cv-entry space-y-0.5">
                  <div className="flex flex-wrap justify-between gap-2">
                    <span>
                      <strong className="text-slate-950">{item.title}</strong>
                      {item.subtitle && ` — ${item.subtitle}`}
                    </span>
                    {item.date && (
                      <span className="text-slate-600">{item.date}</span>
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
