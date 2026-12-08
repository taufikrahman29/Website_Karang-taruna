import React from "react";
import { requireAdminPage } from "@/lib/admin-page-guard";
import { hasPermission } from "@/lib/rbac";
import { AgendaManager } from "./AgendaManager";

export const dynamic = "force-dynamic";

export default async function AdminAgendaPage() {
  const session = await requireAdminPage("agenda");
  return <AgendaManager canDelete={hasPermission(session.role, "agenda", "delete")} />;
}

