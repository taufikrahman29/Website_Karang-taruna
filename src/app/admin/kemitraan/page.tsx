import React from "react";
import { requireAdminPage } from "@/lib/admin-page-guard";
import { hasPermission } from "@/lib/rbac";
import { PartnershipsManager } from "./PartnershipsManager";

export const dynamic = "force-dynamic";

export default async function AdminKemitraanPage() {
  const session = await requireAdminPage("partnerships");
  return (
    <PartnershipsManager
      canWrite={hasPermission(session.role, "partnerships", "write")}
      canDelete={hasPermission(session.role, "partnerships", "delete")}
    />
  );
}

