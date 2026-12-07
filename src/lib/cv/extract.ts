export const MAX_CV_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export type SupportedCVFileType = "pdf" | "docx";

const PDF_MIME_TYPES = new Set(["application/pdf", "application/x-pdf"]);
const DOCX_MIME_TYPES = new Set([
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/zip",
  "application/octet-stream",
]);

function hasPdfSignature(bytes: Uint8Array): boolean {
  if (bytes.length < 5) return false;
  // "%PDF-"
  return (
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  );
}

function hasZipSignature(bytes: Uint8Array): boolean {
  if (bytes.length < 4) return false;
  // "PK\x03\x04" or empty/spanned ZIP header
  return bytes[0] === 0x50 && bytes[1] === 0x4b;
}

export function detectCVFileType(
  filename: string,
  mimeType: string,
  bytes: Uint8Array
): SupportedCVFileType | null {
  const lowerName = filename.toLowerCase().trim();

  if (
    (lowerName.endsWith(".pdf") || PDF_MIME_TYPES.has(mimeType)) &&
    hasPdfSignature(bytes)
  ) {
    return "pdf";
  }

  if (
    (lowerName.endsWith(".docx") || DOCX_MIME_TYPES.has(mimeType)) &&
    lowerName.endsWith(".docx") &&
    hasZipSignature(bytes)
  ) {
    return "docx";
  }

  return null;
}

export async function extractTextFromCVBuffer(
  buffer: Buffer,
  fileType: SupportedCVFileType
): Promise<{ text: string; pageCount?: number }> {
  if (fileType === "pdf") {
    const { extractText } = await import("unpdf");
    const result = await extractText(new Uint8Array(buffer), {
      mergePages: true,
    });
    const text = typeof result.text === "string" ? result.text.trim() : "";
    return {
      text,
      pageCount: result.totalPages,
    };
  }

  const mammoth = await import("mammoth");
  const result = await mammoth.extractRawText({ buffer });
  const text = typeof result.value === "string" ? result.value.trim() : "";
  return { text };
}
