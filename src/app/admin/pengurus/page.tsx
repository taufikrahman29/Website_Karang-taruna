import React from "react";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/admin-page-guard";
import { hasPermission } from "@/lib/rbac";
import { OfficialsManager } from "./OfficialsManager";

export const dynamic = "force-dynamic";

export default async function AdminPengurusPage() {
  const session = await requireAdminPage("officials");
  const villages = await prisma.village.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <OfficialsManager
      isVillageAdmin={session.role === "ADMIN_DESA"}
      villageId={session.villageId}
      villages={villages}
      canDelete={hasPermission(session.role, "officials", "delete")}
    />
  );
}

