import { execSync } from "child_process";
import fs from "fs";
import path from "path";

function loadEnvLocal() {
  if (process.env.DATABASE_URL) return;
  const envPath = path.join(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"\r\n]*)"?\s*$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2];
    }
  }
}

loadEnvLocal();

const dbUrl = process.env.DATABASE_URL || "";
const isPostgres =
  dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://");

execSync("node scripts/prepare-prisma.mjs", { stdio: "inherit" });

if (isPostgres) {
  console.log("[vercel-build] PostgreSQL detected. Syncing schema with prisma db push...");
  try {
    execSync("npx prisma db push --schema=prisma/schema.prisma --accept-data-loss", {
      stdio: "inherit",
    });
    console.log("[vercel-build] Running idempotent seed check...");
    execSync("npx tsx prisma/seed.ts", { stdio: "inherit" });
  } catch (err) {
    console.warn(
      "[vercel-build] Warning: Could not push/seed PostgreSQL during build:",
      err instanceof Error ? err.message : err
    );
  }
} else {
  console.log("[vercel-build] No PostgreSQL DATABASE_URL detected at build time. Skipping db push.");
}

console.log("[vercel-build] Building Next.js application...");
execSync("npx next build", { stdio: "inherit" });
