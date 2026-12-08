import React from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { canAccessAdmin } from "@/lib/rbac";
import { getWebsiteSettings } from "@/lib/queries";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [session, settings] = await Promise.all([
    getSession(),
    getWebsiteSettings(),
  ]);

  if (!session || !canAccessAdmin(session.role)) {
    redirect("/login");
  }

  return (
    <AdminShell session={session} logoUrl={settings?.logoUrl}>
      {children}
    </AdminShell>
  );
}
