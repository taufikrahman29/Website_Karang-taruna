import React from "react";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/admin-page-guard";
import { hasPermission } from "@/lib/rbac";
import { MembersManager } from "./MembersManager";

export const dynamic = "force-dynamic";

export default async function AdminAnggotaPage() {
  const session = await requireAdminPage("members");
  const villages = await prisma.village.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <MembersManager
      isVillageAdmin={session.role === "ADMIN_DESA"}
      villageId={session.villageId}
      villages={villages}
      canDelete={hasPermission(session.role, "members", "delete")}
    />
  );
}

