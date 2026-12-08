import React from "react";
import { requireAdminPage } from "@/lib/admin-page-guard";
import { hasPermission } from "@/lib/rbac";
import { GalleryManager } from "./GalleryManager";

export const dynamic = "force-dynamic";

export default async function AdminGaleriPage() {
  const session = await requireAdminPage("gallery");
  return <GalleryManager canDelete={hasPermission(session.role, "gallery", "delete")} />;
}

