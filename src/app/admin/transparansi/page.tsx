import React from "react";
import { requireAdminPage } from "@/lib/admin-page-guard";
import { hasPermission } from "@/lib/rbac";
import { TransparencyManager } from "./TransparencyManager";

export const dynamic = "force-dynamic";

export default async function AdminTransparansiPage() {
  const session = await requireAdminPage("transparency");
  return (
    <TransparencyManager
      canWrite={hasPermission(session.role, "transparency", "write")}
      canDelete={hasPermission(session.role, "transparency", "delete")}
    />
  );
}

