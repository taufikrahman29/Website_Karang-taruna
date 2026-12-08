import React from "react";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/admin-page-guard";
import { hasPermission } from "@/lib/rbac";
import { NewsManager } from "./NewsManager";

export const dynamic = "force-dynamic";

export default async function AdminBeritaPage() {
  const session = await requireAdminPage("news");
  const programs = await prisma.program.findMany({
    select: { id: true, title: true },
    orderBy: { orderIndex: "asc" },
  });

  return (
    <NewsManager
      canDelete={hasPermission(session.role, "news", "delete")}
      programs={programs}
    />
  );
}

