import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiPermission } from "@/lib/auth";

export async function GET(request: Request) {
  const auth = await requireApiPermission("overview", "read");
  if ("error" in auth) return auth.error;

  const { session } = auth;
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";

  const isVillageScoped = session.role === "ADMIN_DESA";
  const villageFilter = isVillageScoped && session.villageId ? { villageId: session.villageId } : {};

  const [
    villagesCount,
    membersTotal,
    membersPending,
    programsCount,
    newsCount,
    agendasUpcoming,
    lettersCount,
    reportsTotal,
    reportsPending,
    aspirationsOpen,
    partnershipsPending,
    archiveCount,
    recentLogs,
    villagesActivity,
  ] = await Promise.all([
    prisma.village.count({ where: { isActive: true } }),
    prisma.member.count({ where: villageFilter }),
    prisma.member.count({ where: { ...villageFilter, status: "PENDING" } }),
    prisma.program.count(),
    prisma.news.count({ where: villageFilter }),
    prisma.agenda.count({ where: { ...villageFilter, status: { in: ["UPCOMING", "ONGOING"] } } }),
    prisma.letter.count(),
    prisma.activityReport.count({ where: villageFilter }),
    prisma.activityReport.count({ where: { ...villageFilter, status: "SUBMITTED" } }),
    prisma.aspiration.count({
      where: {
        status: { in: ["MENUNGGU_VERIFIKASI", "SEDANG_DITINJAU", "DALAM_TINDAK_LANJUT"] },
      },
    }),
    prisma.partnership.count({ where: { status: "PENGAJUAN" } }),
    prisma.documentArchive.count(),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    prisma.village.findMany({
      where: {
        isActive: true,
        ...(isVillageScoped && session.villageId ? { id: session.villageId } : {}),
      },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        _count: { select: { members: true, reports: true, officials: true } },
      },
    }),
  ]);

  let searchResults: Array<{ type: string; label: string; href: string }> = [];
  if (q.length >= 2) {
    const [foundNews, foundVillages, foundMembers, foundLetters, foundPrograms, foundAspirations] =
      await Promise.all([
        prisma.news.findMany({
          where: { title: { contains: q }, ...villageFilter },
          take: 4,
          select: { title: true },
        }),
        prisma.village.findMany({
          where: { name: { contains: q } },
          take: 4,
          select: { name: true },
        }),
        prisma.member.findMany({
          where: { fullName: { contains: q }, ...villageFilter },
          take: 4,
          select: { fullName: true, memberNumber: true },
        }),
        session.role !== "ADMIN_DESA"
          ? prisma.letter.findMany({
              where: { OR: [{ subject: { contains: q } }, { letterNumber: { contains: q } }] },
              take: 4,
              select: { subject: true, letterNumber: true },
            })
          : Promise.resolve([]),
        prisma.program.findMany({
          where: { title: { contains: q } },
          take: 3,
          select: { title: true },
        }),
        session.role !== "ADMIN_DESA"
          ? prisma.aspiration.findMany({
              where: { OR: [{ ticketNumber: { contains: q } }, { subject: { contains: q } }] },
              take: 3,
              select: { ticketNumber: true, subject: true },
            })
          : Promise.resolve([]),
      ]);

    searchResults = [
      ...foundNews.map((n) => ({ type: "Berita", label: n.title, href: "/admin/berita" })),
      ...foundVillages.map((v) => ({ type: "Desa", label: v.name, href: "/admin/desa" })),
      ...foundMembers.map((m) => ({
        type: "Anggota",
        label: `${m.fullName} (${m.memberNumber})`,
        href: "/admin/anggota",
      })),
      ...foundLetters.map((l) => ({
        type: "Surat",
        label: `${l.letterNumber} — ${l.subject}`,
        href: "/admin/surat",
      })),
      ...foundPrograms.map((p) => ({
        type: "Program",
        label: p.title,
        href: "/admin/program",
      })),
      ...foundAspirations.map((a) => ({
        type: "Aspirasi",
        label: `${a.ticketNumber} — ${a.subject}`,
        href: "/admin/aspirasi",
      })),
    ];
  }

  return NextResponse.json({
    stats: {
      villagesCount,
      membersTotal,
      membersPending,
      programsCount,
      newsCount,
      agendasUpcoming,
      lettersCount,
      reportsTotal,
      reportsPending,
      aspirationsOpen,
      partnershipsPending,
      archiveCount,
    },
    notifications: [
      membersPending > 0
        ? { label: `${membersPending} anggota menunggu aktivasi`, href: "/admin/anggota" }
        : null,
      reportsPending > 0
        ? { label: `${reportsPending} laporan desa perlu verifikasi`, href: "/admin/laporan" }
        : null,
      aspirationsOpen > 0
        ? { label: `${aspirationsOpen} aspirasi/pesan belum selesai`, href: "/admin/aspirasi" }
        : null,
      partnershipsPending > 0
        ? { label: `${partnershipsPending} pengajuan kemitraan baru`, href: "/admin/kemitraan" }
        : null,
    ].filter(Boolean),
    villageChartData: villagesActivity.map((v) => ({
      name: v.name.replace("Desa ", ""),
      anggota: v._count.members,
      laporan: v._count.reports,
      pengurus: v._count.officials,
    })),
    recentLogs,
    searchResults,
  });
}

