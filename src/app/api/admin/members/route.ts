import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { enforceVillageScope, requireApiPermission } from "@/lib/auth";
import { csrfGuard } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";
import { sanitizePlainText } from "@/lib/utils";

const memberSchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().min(8).max(25),
  gender: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  villageId: z.string().min(1),
  skills: z.string().optional().nullable(),
  interests: z.string().optional().nullable(),
  status: z.enum(["PENDING", "ACTIVE", "SUSPENDED", "ALUMNI"]).optional(),
});

export async function GET(request: Request) {
  const auth = await requireApiPermission("members", "read");
  if ("error" in auth) return auth.error;
  const { session } = auth;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");

  const items = await prisma.member.findMany({
    where: {
      ...(session.role === "ADMIN_DESA" && session.villageId
        ? { villageId: session.villageId }
        : {}),
      ...(status ? { status: status as "PENDING" | "ACTIVE" | "SUSPENDED" | "ALUMNI" } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: { village: { select: { name: true } } },
  });

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("members", "write");
  if ("error" in auth) return auth.error;
  const { session } = auth;

  const body = await request.json();
  const parsed = memberSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Data anggota tidak valid." }, { status: 400 });
  }

  const targetVillageId =
    session.role === "ADMIN_DESA" ? session.villageId! : parsed.data.villageId;
  const scopeErr = enforceVillageScope(session, targetVillageId);
  if (scopeErr) return scopeErr;

  const count = await prisma.member.count();
  const year = new Date().getFullYear();
  const memberNumber = `KT-CKC-${year}-${String(count + 1).padStart(4, "0")}-${crypto
    .randomBytes(2)
    .toString("hex")
    .toUpperCase()}`;
  const qrToken = `KT-${crypto.randomBytes(8).toString("hex").toUpperCase()}`;

  const created = await prisma.member.create({
    data: {
      memberNumber,
      fullName: sanitizePlainText(parsed.data.fullName),
      email: parsed.data.email.trim().toLowerCase(),
      phone: sanitizePlainText(parsed.data.phone),
      gender: parsed.data.gender || null,
      address: parsed.data.address || null,
      villageId: targetVillageId,
      skills: parsed.data.skills || null,
      interests: parsed.data.interests || null,
      qrToken,
      status: parsed.data.status ?? "ACTIVE",
    },
  });

  await logAudit({
    session,
    action: "CREATE_MEMBER",
    entity: "Member",
    entityId: created.id,
    details: `${created.fullName} (${created.memberNumber})`,
    request,
  });

  return NextResponse.json({ item: created }, { status: 201 });
}

