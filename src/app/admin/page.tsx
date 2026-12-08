import React from "react";
import { requireAdminPage } from "@/lib/admin-page-guard";
import { hasPermission, ROLE_LABELS } from "@/lib/rbac";
import { OverviewDashboardClient } from "@/components/admin/OverviewDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const session = await requireAdminPage("overview");

  return (
    <OverviewDashboardClient
      canBackup={hasPermission(session.role, "backup", "read")}
      roleLabel={ROLE_LABELS[session.role]}
      villageName={session.villageName}
    />
  );
}

