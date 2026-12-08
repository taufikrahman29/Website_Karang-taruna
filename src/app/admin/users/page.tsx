import React from "react";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/admin-page-guard";
import { hasPermission } from "@/lib/rbac";
import { UsersManager } from "./UsersManager";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const session = await requireAdminPage("users");
  const villages = await prisma.village.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <UsersManager
      isSuperAdmin={session.role === "SUPER_ADMIN"}
      canDelete={hasPermission(session.role, "users", "delete")}
      villages={villages}
    />
  );
}

