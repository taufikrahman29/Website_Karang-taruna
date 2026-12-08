import React from "react";
import { requireAdminPage } from "@/lib/admin-page-guard";
import { SettingsManager } from "./SettingsManager";

export const dynamic = "force-dynamic";

export default async function AdminPengaturanPage() {
  await requireAdminPage("settings");
  return <SettingsManager />;
}

