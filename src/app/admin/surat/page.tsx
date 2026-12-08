import React from "react";
import { requireAdminPage } from "@/lib/admin-page-guard";
import { hasPermission } from "@/lib/rbac";
import { LettersManager } from "./LettersManager";

export const dynamic = "force-dynamic";

export default async function AdminSuratPage() {
  const session = await requireAdminPage("letters");
  return <LettersManager canDelete={hasPermission(session.role, "letters", "delete")} />;
}

