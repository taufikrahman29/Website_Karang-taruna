import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiPermission } from "@/lib/auth";
import { logAudit } from "@/lib/security";

export async function GET(request: Request) {
  const auth = await requireApiPermission("backup", "read");
  if ("error" in auth) return auth.error;

  const [
    villages,
    officials,
    members,
    programs,
    news,
    agendas,
    letters,
    reports,
    documents,
    aspirations,
    partnerships,
    gallery,
    transparency,
    achievements,
    settings,
  ] = await Promise.all([
    prisma.village.findMany(),
    prisma.official.findMany(),
    prisma.member.findMany(),
    prisma.program.findMany(),
    prisma.news.findMany(),
    prisma.agenda.findMany({ include: { registrations: true } }),
    prisma.letter.findMany(),
    prisma.activityReport.findMany(),
    prisma.documentArchive.findMany(),
    prisma.aspiration.findMany(),
    prisma.partnership.findMany(),
    prisma.galleryItem.findMany(),
    prisma.transparencyRecord.findMany(),
    prisma.achievement.findMany(),
    prisma.websiteSetting.findMany(),
  ]);

  await logAudit({
    session: auth.session,
    action: "EXPORT_DATABASE_BACKUP",
    entity: "System",
    details: "Ekspor cadangan database JSON",
    request,
  });

  const payload = {
    exportedAt: new Date().toISOString(),
    exportedBy: auth.session.email,
    data: {
      villages,
      officials,
      members,
      programs,
      news,
      agendas,
      letters,
      reports,
      documents,
      aspirations,
      partnerships,
      gallery,
      transparency,
      achievements,
      settings,
    },
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="backup-kt-cikancung-${new Date()
        .toISOString()
        .slice(0, 10)}.json"`,
    },
  });
}

