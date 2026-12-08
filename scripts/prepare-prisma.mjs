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
const isLocalSqlite = dbUrl.startsWith("file:") && process.env.VERCEL !== "1";
const schema = isLocalSqlite
  ? "prisma/schema.sqlite.prisma"
  : "prisma/schema.prisma";

console.log(`[prepare-prisma] Generating Prisma Client using ${schema}...`);
execSync(`npx prisma generate --schema=${schema}`, { stdio: "inherit" });
