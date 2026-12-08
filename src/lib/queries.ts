import { prisma } from "@/lib/prisma";

export async function getWebsiteSettings() {
  const setting = await prisma.websiteSetting.findUnique({
    where: { id: "main" },
  });
  return setting;
}

