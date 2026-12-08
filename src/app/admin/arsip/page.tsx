import React from "react";
import { requireAdminPage } from "@/lib/admin-page-guard";
import { hasPermission } from "@/lib/rbac";
import { ArchiveManager } from "./ArchiveManager";

export const dynamic = "force-dynamic";

export default async function AdminArsipPage() {
  const session = await requireAdminPage("archive");
  return <ArchiveManager canDelete={hasPermission(session.role, "archive", "delete")} />;
}

