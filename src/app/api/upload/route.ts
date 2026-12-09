import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { canAccessAdmin } from "@/lib/rbac";
import { saveUploadedFile } from "@/lib/upload";
import { checkRateLimit, logAudit, verifySameOrigin } from "@/lib/security";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origin tidak valid." }, { status: 403 });
  }

  const session = await getSession();
  if (!session || !canAccessAdmin(session.role)) {
    return NextResponse.json(
      { error: "Akses ditolak. Hanya pengurus terautentikasi yang dapat mengunggah berkas." },
      { status: 403 }
    );
  }

  const rl = checkRateLimit(`upload:${session.id}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak unggahan dalam satu menit." },
      { status: 429 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folderRaw = String(formData.get("folder") ?? "images");
    const folder = (["images", "documents", "avatars", "reports", "sk"].includes(folderRaw)
      ? folderRaw
      : "images") as "images" | "documents" | "avatars" | "reports" | "sk";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Berkas tidak ditemukan." }, { status: 400 });
    }

    const saved = await saveUploadedFile(file, folder);

    await logAudit({
      session,
      action: "UPLOAD_FILE",
      entity: "File",
      details: `Mengunggah ${saved.fileName} ke ${saved.url}`,
      request,
    });

    return NextResponse.json(saved, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal mengunggah berkas." },
      { status: 400 }
    );
  }
}

