import { prisma } from "@/lib/prisma";
import { FALLBACK_WEBSITE_SETTINGS } from "@/lib/fallback-data";

export async function getWebsiteSettings() {
  try {
    const setting = await prisma.websiteSetting.findUnique({
      where: { id: "main" },
    });
    return setting ?? FALLBACK_WEBSITE_SETTINGS;
  } catch (err) {
    console.error("[getWebsiteSettings] Database unavailable, using fallback:", err);
    return FALLBACK_WEBSITE_SETTINGS;
  }
}

export async function safeDb<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    console.error("[safeDb] Database query failed, returning fallback:", err);
    return fallback;
  }
}
