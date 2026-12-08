import React from "react";
import { requireAdminPage } from "@/lib/admin-page-guard";
import { hasPermission } from "@/lib/rbac";
import { ProgramManager } from "./ProgramManager";

export const dynamic = "force-dynamic";

export default async function AdminProgramPage() {
  const session = await requireAdminPage("programs");
  return (
    <ProgramManager
      canWrite={hasPermission(session.role, "programs", "write")}
      canDelete={hasPermission(session.role, "programs", "delete")}
    />
  );
}

