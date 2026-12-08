import React from "react";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/admin-page-guard";
import { hasPermission } from "@/lib/rbac";
import { ReportsManager } from "./ReportsManager";

export const dynamic = "force-dynamic";

export default async function AdminLaporanPage() {
  const session = await requireAdminPage("reports");
  const [villages, programs] = await Promise.all([
    prisma.village.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.program.findMany({ select: { id: true, title: true }, orderBy: { orderIndex: "asc" } }),
  ]);

  return (
    <ReportsManager
      isVillageAdmin={session.role === "ADMIN_DESA"}
      villageId={session.villageId}
      villages={villages}
      programs={programs}
      canWrite={hasPermission(session.role, "reports", "write")}
      canVerify={hasPermission(session.role, "reports", "verify")}
      canDelete={hasPermission(session.role, "reports", "delete")}
    />
  );
}

