import React from "react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { getWebsiteSettings } from "@/lib/queries";
import { getSession } from "@/lib/auth";
import { canAccessAdmin } from "@/lib/rbac";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, session] = await Promise.all([
    getWebsiteSettings(),
    getSession(),
  ]);

  const isLoggedIn = Boolean(session && canAccessAdmin(session.role));

  return (
    <div className="min-h-screen flex flex-col pb-24 lg:pb-0">
      <PublicNavbar
        orgName={settings?.orgName}
        logoUrl={settings?.logoUrl}
        tagline={settings?.tagline}
        isLoggedIn={isLoggedIn}
        userName={session?.name ?? null}
      />
      <main className="flex-1">{children}</main>
      <PublicFooter
        orgName={settings?.orgName}
        logoUrl={settings?.logoUrl}
        slogan={settings?.slogan}
        motto={settings?.motto}
        officeAddress={settings?.officeAddress}
        email={settings?.email}
        phone={settings?.phone}
      />
      <MobileBottomNav
        orgName={settings?.orgName}
        logoUrl={settings?.logoUrl}
        isLoggedIn={isLoggedIn}
        userName={session?.name ?? null}
      />
    </div>
  );
}

