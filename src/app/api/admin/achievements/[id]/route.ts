import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiPermission } from "@/lib/auth";
import { csrfGuard } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("achievements", "delete");
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const deleted = await prisma.achievement.delete({ where: { id } });
  await logAudit({
    session: auth.session,
    action: "DELETE_ACHIEVEMENT",
    entity: "Achievement",
    entityId: id,
    details: deleted.title,
    request,
  });

  return NextResponse.json({ ok: true });
}

