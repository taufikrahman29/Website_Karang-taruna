import React from "react";
import { getWebsiteSettings } from "@/lib/queries";
import { LoginClient } from "./LoginClient";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const settings = await getWebsiteSettings();
  return (
    <LoginClient
      logoUrl={settings?.logoUrl}
      orgName={settings?.orgName}
    />
  );
}
