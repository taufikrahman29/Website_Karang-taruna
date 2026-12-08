import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { canAccessAdmin } from "@/lib/rbac";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const doc = await prisma.documentArchive.findUnique({ where: { id } });

  if (!doc) {
    return NextResponse.json({ error: "Dokumen tidak ditemukan." }, { status: 404 });
  }

  if (doc.accessLevel !== "PUBLIC") {
    const session = await getSession();
    if (!session || !canAccessAdmin(session.role)) {
      return NextResponse.json(
        { error: "Dokumen ini bersifat internal. Silakan masuk sebagai pengurus." },
        { status: 403 }
      );
    }
  }

  await prisma.documentArchive.update({
    where: { id: doc.id },
    data: { downloadCount: { increment: 1 } },
  });

  return NextResponse.json({
    fileUrl: doc.fileUrl,
    fileName: doc.fileName,
    downloadCount: doc.downloadCount + 1,
  });
}

