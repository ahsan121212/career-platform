import React from "react";
import type { CVContent, CVTemplateId } from "@/types/cv";
import { ModernTemplate } from "@/components/cv/templates/ModernTemplate";
import { ProfessionalTemplate } from "@/components/cv/templates/ProfessionalTemplate";
import { MinimalTemplate } from "@/components/cv/templates/MinimalTemplate";

interface CVTemplateRendererProps {
  template: CVTemplateId;
  content: CVContent;
}

export function CVTemplateRenderer({
  template,
  content,
}: CVTemplateRendererProps) {
  switch (template) {
    case "professional":
      return <ProfessionalTemplate content={content} />;
    case "minimal":
      return <MinimalTemplate content={content} />;
    case "modern":
    default:
      return <ModernTemplate content={content} />;
  }
}
