import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiPermission } from "@/lib/auth";
import { csrfGuard } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";
import { ASPIRATION_STATUS_META, normalizeWhatsappNumber } from "@/lib/aspirations";

const updateSchema = z.object({
  status: z.enum([
    "MENUNGGU_VERIFIKASI",
    "SEDANG_DITINJAU",
    "DALAM_TINDAK_LANJUT",
    "SELESAI",
    "DITOLAK",
  ]),
  responseNote: z.string().nullable().optional(),
  rejectionReason: z.string().nullable().optional(),
  isPublic: z.boolean().optional(),
});

async function trySendWhatsappApiNotification(params: {
  phone: string;
  ticketNumber: string;
  statusLabel: string;
  note?: string | null;
}) {
  const apiUrl = process.env.WHATSAPP_API_URL;
  const apiToken = process.env.WHATSAPP_API_TOKEN;
  if (!apiUrl || !apiToken) return false;

  const to = normalizeWhatsappNumber(params.phone);
  if (!to) return false;

  try {
    await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiToken}`,
      },
      body: JSON.stringify({
        to,
        text: `Pembaruan Status Aspirasi (${params.ticketNumber}): ${params.statusLabel}.${
          params.note ? `\nCatatan Pengurus: ${params.note}` : ""
        }`,
      }),
    });
    return true;
  } catch {
    return false;
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("aspirations", "write");
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const existing = await prisma.aspiration.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Aspirasi tidak ditemukan." }, { status: 404 });
  }

  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data tidak valid." },
      { status: 400 }
    );
  }

  if (
    parsed.data.status === "DITOLAK" &&
    (!parsed.data.rejectionReason || parsed.data.rejectionReason.trim().length < 5)
  ) {
    return NextResponse.json(
      { error: "Alasan penolakan wajib diisi minimal 5 karakter saat status Ditolak." },
      { status: 400 }
    );
  }

  const noteText =
    parsed.data.status === "DITOLAK"
      ? parsed.data.rejectionReason?.trim() || parsed.data.responseNote?.trim()
      : parsed.data.responseNote?.trim() || null;

  const statusChanged = existing.status !== parsed.data.status;
  const noteChanged =
    (noteText ?? null) !== (existing.responseNote ?? null) ||
    (parsed.data.rejectionReason ?? null) !== (existing.rejectionReason ?? null);

  const updated = await prisma.aspiration.update({
    where: { id },
    data: {
      status: parsed.data.status,
      responseNote: parsed.data.responseNote ?? existing.responseNote,
      rejectionReason:
        parsed.data.status === "DITOLAK"
          ? parsed.data.rejectionReason ?? null
          : null,
      ...(parsed.data.isPublic !== undefined ? { isPublic: parsed.data.isPublic } : {}),
      handledById: auth.session.id,
      ...(statusChanged || noteChanged
        ? {
            history: {
              create: {
                status: parsed.data.status,
                note:
                  noteText ||
                  `Status diperbarui menjadi ${ASPIRATION_STATUS_META[parsed.data.status].label}.`,
                changedByName: auth.session.name,
              },
            },
          }
        : {}),
    },
    include: {
      handledBy: { select: { name: true } },
      history: { orderBy: { createdAt: "desc" } },
    },
  });

  let waSentViaApi = false;
  if (updated.senderPhone && (statusChanged || noteChanged)) {
    waSentViaApi = await trySendWhatsappApiNotification({
      phone: updated.senderPhone,
      ticketNumber: updated.ticketNumber,
      statusLabel: ASPIRATION_STATUS_META[parsed.data.status].label,
      note: noteText,
    });
  }

  await logAudit({
    session: auth.session,
    action: "UPDATE_ASPIRATION",
    entity: "Aspiration",
    entityId: id,
    details: `${updated.ticketNumber} (${updated.status})`,
    request,
  });

  return NextResponse.json({ item: updated, waSentViaApi });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("aspirations", "delete");
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const deleted = await prisma.aspiration.delete({ where: { id } });
  await logAudit({
    session: auth.session,
    action: "DELETE_ASPIRATION",
    entity: "Aspiration",
    entityId: id,
    details: deleted.ticketNumber,
    request,
  });

  return NextResponse.json({ ok: true });
}
