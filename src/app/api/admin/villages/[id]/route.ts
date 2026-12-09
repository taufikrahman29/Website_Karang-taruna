import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { enforceVillageScope, requireApiPermission } from "@/lib/auth";
import { csrfGuard } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";

const updateSchema = z.object({
  name: z.string().min(3).max(120).optional(),
  code: z.string().nullable().optional(),
  chairpersonName: z.string().nullable().optional(),
  chairpersonPhotoUrl: z.string().nullable().optional(),
  chairpersonPhone: z.string().nullable().optional(),
  skDocumentUrl: z.string().nullable().optional(),
  skFileName: z.string().nullable().optional(),
  email: z.string().nullable().optional(),
  address: z.string().nullable().optional(),
  period: z.string().optional(),
  profile: z.string().nullable().optional(),
  vision: z.string().nullable().optional(),
  mission: z.string().nullable().optional(),
  workPrograms: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
});

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("villages", "write");
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const scopeErr = enforceVillageScope(auth.session, id);
  if (scopeErr) return scopeErr;

  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Data tidak valid." }, { status: 400 });
  }

  const { skDocumentUrl, skFileName, ...rest } = parsed.data;
  const skData =
    skDocumentUrl === undefined
      ? {}
      : skDocumentUrl
      ? {
          skDocumentUrl,
          skFileName: skFileName || "SK-Kepengurusan.pdf",
          skUploadedAt: new Date(),
        }
      : {
          skDocumentUrl: null,
          skFileName: null,
          skUploadedAt: null,
        };

  const updated = await prisma.village.update({
    where: { id },
    data: {
      ...rest,
      ...skData,
    },
  });

  await logAudit({
    session: auth.session,
    action: "UPDATE_VILLAGE",
    entity: "Village",
    entityId: id,
    details: updated.name,
    request,
  });

  return NextResponse.json({ item: updated });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("villages", "delete");
  if ("error" in auth) return auth.error;

  if (auth.session.role === "ADMIN_DESA") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const { id } = await context.params;
  const deleted = await prisma.village.delete({ where: { id } });
  await logAudit({
    session: auth.session,
    action: "DELETE_VILLAGE",
    entity: "Village",
    entityId: id,
    details: deleted.name,
    request,
  });

  return NextResponse.json({ ok: true });
}

