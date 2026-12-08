import React from "react";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/admin-page-guard";
import { hasPermission } from "@/lib/rbac";
import { AspirationsManager } from "./AspirationsManager";

export const dynamic = "force-dynamic";

export default async function AdminAspirasiPage() {
  const session = await requireAdminPage("aspirations");
  const villages = await prisma.village.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <AspirationsManager
      canDelete={hasPermission(session.role, "aspirations", "delete")}
      villages={villages}
    />
  );
}
