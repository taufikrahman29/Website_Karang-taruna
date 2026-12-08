import React from "react";
import { requireAdminPage } from "@/lib/admin-page-guard";
import { hasPermission } from "@/lib/rbac";
import { VillagesManager } from "./VillagesManager";

export const dynamic = "force-dynamic";

export default async function AdminDesaPage() {
  const session = await requireAdminPage("villages");
  return (
    <VillagesManager
      isVillageAdmin={session.role === "ADMIN_DESA"}
      canDelete={hasPermission(session.role, "villages", "delete")}
      canWrite={hasPermission(session.role, "villages", "write")}
    />
  );
}

