import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "You must be signed in to upload a profile picture." },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("avatar");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please select an image file to upload." },
        { status: 400 }
      );
    }

    const ext = ALLOWED_MIME_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Only JPG, PNG, and WebP images are supported." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Profile picture must be 2 MB or smaller." },
        { status: 400 }
      );
    }

    const filePath = `${user.id}/avatar-${Date.now()}.${ext}`;
    const arrayBuffer = await file.arrayBuffer();
    const fileBuffer = new Uint8Array(arrayBuffer);

    // Clean up any prior avatar files inside this user's folder
    const { data: existingFiles } = await supabase.storage
      .from("avatars")
      .list(user.id);

    if (existingFiles && existingFiles.length > 0) {
      const pathsToRemove = existingFiles.map((f) => `${user.id}/${f.name}`);
      await supabase.storage.from("avatars").remove(pathsToRemove);
    }

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(filePath, fileBuffer, {
        contentType: file.type,
        upsert: true,
      });

    if (uploadError) {
      const msg = uploadError.message.toLowerCase();
      if (msg.includes("bucket") || msg.includes("not found")) {
        return NextResponse.json(
          {
            error:
              "Profile picture storage bucket ('avatars') is not configured yet. Please run the database migration SQL in Supabase.",
          },
          { status: 503 }
        );
      }
      return NextResponse.json(
        { error: uploadError.message || "Failed to upload profile picture." },
        { status: 500 }
      );
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("avatars").getPublicUrl(filePath);

    const { error: updateError } = await supabase.from("profiles").upsert(
      {
        id: user.id,
        email: user.email ?? "",
        avatar_url: publicUrl,
      },
      { onConflict: "id" }
    );

    if (updateError) {
      return NextResponse.json(
        { error: updateError.message || "Failed to save profile picture URL." },
        { status: 500 }
      );
    }

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/profile");

    return NextResponse.json({
      avatar_url: publicUrl,
      message: "Profile picture updated.",
    });
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred while uploading the image." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const { data: existingFiles } = await supabase.storage
      .from("avatars")
      .list(user.id);

    if (existingFiles && existingFiles.length > 0) {
      const pathsToRemove = existingFiles.map((f) => `${user.id}/${f.name}`);
      await supabase.storage.from("avatars").remove(pathsToRemove);
    }

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ avatar_url: null })
      .eq("id", user.id);

    if (updateError) {
      return NextResponse.json(
        { error: updateError.message || "Failed to remove profile picture." },
        { status: 500 }
      );
    }

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/profile");

    return NextResponse.json({
      avatar_url: null,
      message: "Profile picture removed.",
    });
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred while removing the image." },
      { status: 500 }
    );
  }
}
