
"use client";

import React, { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import type { CVContent, CVTemplateId } from "@/types/cv";
import { CVTemplateRenderer } from "@/components/cv/templates/CVTemplateRenderer";

interface CVPrintPortalProps {
  template: CVTemplateId;
  content: CVContent;
}

const subscribeToDocument = () => () => {};

const getDocumentBody = (): HTMLElement | null => document.body;

const getServerDocumentBody = (): HTMLElement | null => null;

export function triggerCVPdfExport(cvTitle: string) {
  if (typeof window === "undefined") return;

  const originalTitle = document.title;
  const safeName =
    cvTitle
      .trim()
      .replace(/[^a-zA-Z0-9_\-\s]/g, "")
      .replace(/\s+/g, "_") || "Career_Companion_CV";

  document.body.dataset.printingCv = "true";
  document.title = safeName;

  const cleanup = () => {
    delete document.body.dataset.printingCv;
    document.title = originalTitle;
    window.removeEventListener("afterprint", cleanup);
  };

  window.addEventListener("afterprint", cleanup);

  requestAnimationFrame(() => {
    window.print();
    setTimeout(cleanup, 1500);
  });
}

export function CVPrintPortal({
  template,
  content,
}: CVPrintPortalProps) {
  const portalTarget = useSyncExternalStore(
    subscribeToDocument,
    getDocumentBody,
    getServerDocumentBody
  );

  if (!portalTarget) return null;

  return createPortal(
    <div id="cv-print-portal">
      <CVTemplateRenderer template={template} content={content} />
    </div>,
    portalTarget
  );
}
