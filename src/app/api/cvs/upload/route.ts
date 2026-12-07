import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  detectCVFileType,
  extractTextFromCVBuffer,
  MAX_CV_UPLOAD_BYTES,
} from "@/lib/cv/extract";
import { parseExtractedCVText } from "@/lib/cv/parser";
import { isCVSchemaMissingError } from "@/lib/cv/queries";

function sanitizeFilename(name: string): string {
  const base = name.replace(/[^a-zA-Z0-9._-]/g, "_").replace(/_+/g, "_");
  return base.slice(0, 120) || "uploaded_cv";
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "You must be signed in to upload a CV." },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please select a PDF or DOCX file to upload." },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { error: "The uploaded file is empty." },
        { status: 400 }
      );
    }

    if (file.size > MAX_CV_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "File exceeds the 5 MB maximum upload size." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    const fileType = detectCVFileType(file.name, file.type, bytes);

    if (!fileType) {
      return NextResponse.json(
        {
          error:
            "Unsupported or corrupted file. Please upload a valid PDF (.pdf) or Word (.docx) document.",
        },
        { status: 400 }
      );
    }

    // 1. Extract text on the server before or alongside private storage archival
    let extractedText = "";
    try {
      const buffer = Buffer.from(arrayBuffer);
      const extraction = await extractTextFromCVBuffer(buffer, fileType);
      extractedText = extraction.text;
    } catch {
      return NextResponse.json(
        {
          error:
            "Could not read text from this document. It may be password-protected or corrupted. You can try another file or enter your CV details manually.",
          allowManualFallback: true,
        },
        { status: 422 }
      );
    }

    if (!extractedText || extractedText.trim().length < 20) {
      return NextResponse.json(
        {
          error:
            "No selectable text was found in this document (for example, it may be a scanned image PDF). You can still build your CV from scratch manually.",
          allowManualFallback: true,
        },
        { status: 422 }
      );
    }

    // 2. Upload original document to private Supabase Storage bucket 'cv-uploads'
    const safeName = sanitizeFilename(file.name);
    const storagePath = `${user.id}/${Date.now()}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from("cv-uploads")
      .upload(storagePath, bytes, {
        contentType:
          fileType === "pdf"
            ? "application/pdf"
            : "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        upsert: false,
      });

    if (uploadError) {
      const msg = uploadError.message.toLowerCase();
      if (msg.includes("bucket") || msg.includes("not found")) {
        return NextResponse.json(
          {
            error:
              "Private CV storage bucket ('cv-uploads') is not configured yet. Please run supabase/migrations/20261201_create_cv_builder.sql in Supabase SQL Editor.",
          },
          { status: 503 }
        );
      }
      return NextResponse.json(
        { error: uploadError.message || "Failed to store uploaded file." },
        { status: 500 }
      );
    }

    // 3. Record upload metadata in public.cv_uploads
    let uploadId: string | null = null;
    const { data: uploadRecord, error: recordError } = await supabase
      .from("cv_uploads")
      .insert({
        user_id: user.id,
        storage_path: storagePath,
        original_filename: file.name.slice(0, 200),
        file_type: fileType,
      })
      .select("id")
      .single();

    if (recordError) {
      if (isCVSchemaMissingError(recordError)) {
        return NextResponse.json(
          {
            error:
              "CV Builder tables are not yet created. Please run supabase/migrations/20261201_create_cv_builder.sql in Supabase SQL Editor.",
          },
          { status: 503 }
        );
      }
    } else if (uploadRecord) {
      uploadId = String(uploadRecord.id);
    }

    // 4. Parse extracted text into structured CV sections (preserving rawText too)
    const parsed = parseExtractedCVText(extractedText);

    return NextResponse.json({
      uploadId,
      originalFilename: file.name,
      fileType,
      parsed,
    });
  } catch {
    return NextResponse.json(
      {
        error:
          "An unexpected error occurred while processing your CV upload. Please try again or create your CV manually.",
      },
      { status: 500 }
    );
  }
}
