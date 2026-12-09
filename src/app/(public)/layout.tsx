import React from "react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { getWebsiteSettings } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getWebsiteSettings();

  return (
    <div className="min-h-screen flex flex-col pb-24 lg:pb-0">
      <PublicNavbar
        orgName={settings?.orgName}
        logoUrl={settings?.logoUrl}
        tagline={settings?.tagline}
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
      />
    </div>
  );
}

