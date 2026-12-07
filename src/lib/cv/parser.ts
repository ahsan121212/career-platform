import type {
  CVCertificationItem,
  CVContent,
  CVEducationItem,
  CVExperienceItem,
  CVLanguageItem,
  CVProjectItem,
} from "@/types/cv";
import { createCVItemId, createEmptyCVContent } from "@/lib/cv/defaults";

export interface ParsedCVResult {
  content: CVContent;
  rawText: string;
  unmappedText: string;
  warnings: string[];
}

type SectionKey =
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "projects"
  | "certifications"
  | "languages"
  | "awards"
  | "volunteer"
  | "interests";

const SECTION_HEADING_PATTERNS: Array<{ key: SectionKey; pattern: RegExp }> = [
  {
    key: "summary",
    pattern:
      /^(?:professional\s+summary|career\s+summary|summary|profile|about\s+me|objective|career\s+objective)$/i,
  },
  {
    key: "experience",
    pattern:
      /^(?:work\s+experience|professional\s+experience|experience|employment\s+history|internships?|work\s+history)$/i,
  },
  {
    key: "education",
    pattern: /^(?:education|academic\s+background|academic\s+qualifications|qualifications)$/i,
  },
  {
    key: "skills",
    pattern:
      /^(?:skills|technical\s+skills|core\s+competencies|key\s+skills|technologies|tools\s*&\s*technologies)$/i,
  },
  {
    key: "projects",
    pattern: /^(?:projects|key\s+projects|academic\s+projects|personal\s+projects)$/i,
  },
  {
    key: "certifications",
    pattern:
      /^(?:certifications?|licenses?\s*&\s*certifications?|courses?\s*&\s*certifications?)$/i,
  },
  {
    key: "languages",
    pattern: /^(?:languages?)$/i,
  },
  {
    key: "awards",
    pattern: /^(?:awards?|honors?\s*&\s*awards?|achievements?)$/i,
  },
  {
    key: "volunteer",
    pattern: /^(?:volunteer\s+experience|volunteering|community\s+involvement)$/i,
  },
  {
    key: "interests",
    pattern: /^(?:interests|hobbies|hobbies\s*&\s*interests)$/i,
  },
];

function detectSectionHeading(line: string): SectionKey | null {
  const cleaned = line
    .replace(/[:\-–—|_•*]+$/g, "")
    .replace(/^[:\-–—|_•*]+/g, "")
    .trim();
  if (!cleaned || cleaned.length > 50) return null;

  for (const item of SECTION_HEADING_PATTERNS) {
    if (item.pattern.test(cleaned)) {
      return item.key;
    }
  }
  return null;
}

const DATE_RANGE_REGEX =
  /((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\d{4})\s*(?:-|–|—|to)\s*((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\d{4}|Present|Current|Ongoing)/i;

function parseSkillsLines(lines: string[]): string[] {
  const joined = lines.join(" , ");
  const parts = joined
    .split(/[,|•·;\n]+/)
    .map((p) =>
      p
        .replace(/^[-*]\s*/, "")
        .replace(/^(?:languages|frameworks|tools|skills|databases)\s*:\s*/i, "")
        .trim()
    )
    .filter((p) => p.length >= 1 && p.length <= 60);

  const seen = new Set<string>();
  const unique: string[] = [];
  for (const skill of parts) {
    const key = skill.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(skill);
    }
    if (unique.length >= 40) break;
  }
  return unique;
}

function parseExperienceBlock(lines: string[]): CVExperienceItem[] {
  if (lines.length === 0) return [];
  const entries: CVExperienceItem[] = [];
  let current: CVExperienceItem | null = null;
  let descLines: string[] = [];

  const flush = () => {
    if (!current) return;
    current.description = descLines.join("\n").trim();
    if (current.job_title || current.company || current.description) {
      entries.push(current);
    }
    current = null;
    descLines = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const isBullet = /^[•\-*▪◦]/.test(line);
    const dateMatch = line.match(DATE_RANGE_REGEX);

    if (!isBullet && dateMatch) {
      if (current && (current.job_title || current.description)) {
        flush();
      }
      if (!current) {
        current = {
          id: createCVItemId("exp"),
          job_title: "",
          company: "",
          location: "",
          employment_type: "",
          start_date: dateMatch[1].trim(),
          end_date: /present|current|ongoing/i.test(dateMatch[2])
            ? ""
            : dateMatch[2].trim(),
          is_current: /present|current|ongoing/i.test(dateMatch[2]),
          description: "",
        };
      } else {
        current.start_date = dateMatch[1].trim();
        current.is_current = /present|current|ongoing/i.test(dateMatch[2]);
        current.end_date = current.is_current ? "" : dateMatch[2].trim();
      }

      const remainder = line
        .replace(DATE_RANGE_REGEX, "")
        .replace(/[|•·]+/g, " - ")
        .trim()
        .replace(/^[-,\s]+|[-,\s]+$/g, "");

      if (remainder) {
        const parts = remainder.split(/\s*(?:\||@| at | - )\s*/i).filter(Boolean);
        if (parts.length >= 2) {
          current.job_title = current.job_title || parts[0];
          current.company = current.company || parts[1];
          if (parts[2]) current.location = parts[2];
        } else if (!current.job_title) {
          current.job_title = remainder;
        } else if (!current.company) {
          current.company = remainder;
        }
      }
      continue;
    }

    if (!current) {
      current = {
        id: createCVItemId("exp"),
        job_title: line.slice(0, 120),
        company: "",
        location: "",
        employment_type: "",
        start_date: "",
        end_date: "",
        is_current: false,
        description: "",
      };
    } else if (!isBullet && !current.company && descLines.length === 0 && line.length < 80) {
      current.company = line;
    } else {
      descLines.push(line);
    }
  }

  flush();
  return entries;
}

function parseEducationBlock(lines: string[]): CVEducationItem[] {
  if (lines.length === 0) return [];
  const entries: CVEducationItem[] = [];
  let current: CVEducationItem | null = null;
  let extraLines: string[] = [];

  const flush = () => {
    if (!current) return;
    current.description = extraLines.join("\n").trim();
    if (current.institution || current.degree || current.field_of_study) {
      entries.push(current);
    }
    current = null;
    extraLines = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const yearRange = line.match(/(\d{4})\s*(?:-|–|—|to)\s*(\d{4}|Present|Current)/i);
    const singleYear = line.match(/\b(19\d{2}|20\d{2})\b/);
    const looksLikeDegree = /\b(?:BS|B\.S\.|BSc|BA|BE|MS|M\.S\.|MSc|MA|MBA|PhD|Bachelor|Master|Associate|Intermediate|Matric|Diploma)\b/i.test(
      line
    );

    if (looksLikeDegree || yearRange) {
      if (current && (current.institution || current.degree)) {
        flush();
      }
      current = {
        id: createCVItemId("edu"),
        institution: "",
        degree: "",
        field_of_study: "",
        start_year: yearRange ? yearRange[1] : "",
        graduation_year: yearRange
          ? /present|current/i.test(yearRange[2])
            ? ""
            : yearRange[2]
          : singleYear
            ? singleYear[1]
            : "",
        description: "",
      };

      const cleaned = line
        .replace(DATE_RANGE_REGEX, "")
        .replace(/(\d{4})\s*(?:-|–|—|to)\s*(\d{4}|Present|Current)/i, "")
        .trim();

      if (looksLikeDegree) {
        const inSplit = cleaned.split(/\s+in\s+/i);
        if (inSplit.length >= 2) {
          current.degree = inSplit[0].trim();
          current.field_of_study = inSplit.slice(1).join(" in ").trim();
        } else {
          current.degree = cleaned || line;
        }
      } else if (cleaned) {
        current.institution = cleaned;
      }
      continue;
    }

    if (!current) {
      current = {
        id: createCVItemId("edu"),
        institution: line,
        degree: "",
        field_of_study: "",
        start_year: singleYear ? singleYear[1] : "",
        graduation_year: "",
        description: "",
      };
    } else if (!current.institution) {
      current.institution = line;
    } else if (!current.degree) {
      current.degree = line;
    } else {
      extraLines.push(line);
    }
  }

  flush();
  return entries;
}

function parseProjectsBlock(lines: string[]): CVProjectItem[] {
  if (lines.length === 0) return [];
  const entries: CVProjectItem[] = [];
  let current: CVProjectItem | null = null;
  let descLines: string[] = [];

  const flush = () => {
    if (!current) return;
    current.description = descLines.join("\n").trim();
    if (current.name || current.description) {
      entries.push(current);
    }
    current = null;
    descLines = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const isBullet = /^[•\-*▪◦]/.test(line);
    if (!isBullet && line.length <= 90 && (!current || descLines.length > 0)) {
      if (current) flush();
      const parts = line.split(/\s*(?:\||—|–)\s*/);
      current = {
        id: createCVItemId("proj"),
        name: parts[0].trim(),
        role: parts[1] ? parts[1].trim() : "",
        description: "",
        technologies: [],
        url: "",
      };
    } else if (!current) {
      current = {
        id: createCVItemId("proj"),
        name: line.slice(0, 100),
        role: "",
        description: "",
        technologies: [],
        url: "",
      };
    } else {
      const techMatch = line.match(/^(?:technologies|tech\s*stack|tools|stack)\s*:\s*(.+)$/i);
      if (techMatch) {
        current.technologies = techMatch[1]
          .split(/[,|]+/)
          .map((t) => t.trim())
          .filter(Boolean);
      } else {
        descLines.push(line);
      }
    }
  }

  flush();
  return entries;
}

function parseCertificationsBlock(lines: string[]): CVCertificationItem[] {
  return lines
    .map((l) => l.replace(/^[•\-*▪◦]\s*/, "").trim())
    .filter(Boolean)
    .slice(0, 15)
    .map((line) => {
      const parts = line.split(/\s*(?:\||—|–|-)\s*/);
      return {
        id: createCVItemId("cert"),
        name: parts[0]?.trim() || line,
        issuing_organization: parts[1]?.trim() || "",
        issue_date: parts[2]?.trim() || "",
        expiration_date: "",
        credential_url: "",
      };
    });
}

function parseLanguagesBlock(lines: string[]): CVLanguageItem[] {
  const joined = lines.join("\n");
  const segments = joined
    .split(/[\n,;•]+/)
    .map((s) => s.replace(/^[-*]\s*/, "").trim())
    .filter(Boolean);

  return segments.slice(0, 10).map((seg) => {
    const match = seg.match(/^([^(:\-–]+?)(?:\s*[:\-–(]\s*([^)]+)\)?)?$/);
    return {
      id: createCVItemId("lang"),
      language: match?.[1]?.trim() || seg,
      proficiency: match?.[2]?.trim() || "Professional Working",
    };
  });
}

/**
 * Parses raw text extracted from PDF/DOCX into structured CVContent.
 * Preserves any unmapped sections and always exposes rawText so nothing is silently lost.
 */
export function parseExtractedCVText(rawText: string): ParsedCVResult {
  const content = createEmptyCVContent();
  const warnings: string[] = [];

  const normalized = rawText
    .replace(/\r\n/g, "\n")
    .replace(/\t/g, " ")
    .replace(/\u00a0/g, " ");

  const allLines = normalized
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim());

  // Extract contact metadata globally from full text (top section favored)
  const emailMatch = normalized.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  if (emailMatch) {
    content.personal.email = emailMatch[0].trim();
  }

  const phoneMatch = normalized.match(
    /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)?\d{3,4}[\s.-]?\d{4,6}/
  );
  if (phoneMatch && phoneMatch[0].replace(/\D/g, "").length >= 7) {
    content.personal.phone = phoneMatch[0].trim();
  }

  const linkedinMatch = normalized.match(
    /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[A-Za-z0-9\-_%]+/i
  );
  if (linkedinMatch) {
    content.personal.linkedin_url = linkedinMatch[0].startsWith("http")
      ? linkedinMatch[0]
      : `https://${linkedinMatch[0]}`;
  }

  const urlMatches = normalized.match(/https?:\/\/[^\s)>,]+/gi) || [];
  const nonLinkedinUrl = urlMatches.find(
    (u) => !u.toLowerCase().includes("linkedin.com")
  );
  if (nonLinkedinUrl) {
    content.personal.portfolio_url = nonLinkedinUrl;
  }

  // Split document into header lines + recognized sections
  const headerLines: string[] = [];
  const sectionBuffers: Record<SectionKey, string[]> = {
    summary: [],
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    languages: [],
    awards: [],
    volunteer: [],
    interests: [],
  };

  let activeSection: SectionKey | null = null;
  for (const line of allLines) {
    if (!line) {
      if (activeSection) sectionBuffers[activeSection].push("");
      continue;
    }

    const heading = detectSectionHeading(line);
    if (heading) {
      activeSection = heading;
      continue;
    }

    if (!activeSection) {
      headerLines.push(line);
    } else {
      sectionBuffers[activeSection].push(line);
    }
  }

  // Infer name & headline from top header lines (lines without email/url/phone clutter)
  const cleanHeaderLines = headerLines.filter(
    (l) =>
      !l.includes("@") &&
      !/linkedin\.com|https?:\/\//i.test(l) &&
      l.replace(/[\d\s+\-().]/g, "").length > 2
  );

  if (cleanHeaderLines.length > 0) {
    content.personal.full_name = cleanHeaderLines[0].slice(0, 100);
  }
  if (cleanHeaderLines.length > 1) {
    content.personal.headline = cleanHeaderLines[1].slice(0, 140);
  }

  // Populate recognized sections
  if (sectionBuffers.summary.length > 0) {
    content.summary = sectionBuffers.summary.filter(Boolean).join(" ").trim();
  }

  content.experience = parseExperienceBlock(sectionBuffers.experience);
  content.education = parseEducationBlock(sectionBuffers.education);
  content.skills = parseSkillsLines(sectionBuffers.skills);
  content.projects = parseProjectsBlock(sectionBuffers.projects);
  content.certifications = parseCertificationsBlock(sectionBuffers.certifications);
  content.languages = parseLanguagesBlock(sectionBuffers.languages);

  const optionalMappings: Array<{
    key: "awards" | "volunteer" | "interests";
    type: "Awards" | "Volunteer Experience" | "Interests";
  }> = [
    { key: "awards", type: "Awards" },
    { key: "volunteer", type: "Volunteer Experience" },
    { key: "interests", type: "Interests" },
  ];

  for (const opt of optionalMappings) {
    const lines = sectionBuffers[opt.key].filter(Boolean);
    if (lines.length > 0) {
      content.additional_sections.push({
        id: createCVItemId("sec"),
        type: opt.type,
        title: opt.type,
        items: lines.slice(0, 15).map((line) => ({
          id: createCVItemId("additem"),
          title: line.replace(/^[•\-*]\s*/, "").slice(0, 140),
          subtitle: "",
          date: "",
          description: "",
        })),
      });
    }
  }

  // If almost no recognized sections matched, warn user and preserve all text for manual review
  const matchedSectionCount =
    (content.summary ? 1 : 0) +
    (content.experience.length > 0 ? 1 : 0) +
    (content.education.length > 0 ? 1 : 0) +
    (content.skills.length > 0 ? 1 : 0) +
    (content.projects.length > 0 ? 1 : 0);

  let unmappedText = "";
  if (matchedSectionCount === 0) {
    warnings.push(
      "Standard section headings were not automatically recognized in this document. Your full extracted text is preserved below so you can review and map fields manually."
    );
    unmappedText = normalized.trim();
  } else if (headerLines.length > 4) {
    unmappedText = headerLines.slice(2).join("\n");
  }

  if (!content.personal.full_name) {
    warnings.push(
      "Could not confidently detect your full name. Please verify Personal Information."
    );
  }

  return {
    content,
    rawText: normalized.trim(),
    unmappedText,
    warnings,
  };
}
