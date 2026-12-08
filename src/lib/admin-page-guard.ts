import { redirect } from "next/navigation";
import { getSession, type SessionUser } from "@/lib/auth";
import { hasPermission, type AdminModule } from "@/lib/rbac";

export async function requireAdminPage(module: AdminModule): Promise<SessionUser> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!hasPermission(session.role, module, "read")) {
    redirect("/admin");
  }
  return session;
}

