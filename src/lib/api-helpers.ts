import { NextResponse } from "next/server";
import { verifySameOrigin } from "@/lib/security";
import { slugify } from "@/lib/utils";
import crypto from "crypto";

export function csrfGuard(request: Request): NextResponse | null {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origin tidak valid." }, { status: 403 });
  }
  return null;
}

export function uniqueSlug(title: string): string {
  const base = slugify(title) || "item";
  return `${base}-${crypto.randomBytes(2).toString("hex")}`;
}

export function toRomanMonth(monthIndexZeroBased: number): string {
  const romans = [
    "I", "II", "III", "IV", "V", "VI",
    "VII", "VIII", "IX", "X", "XI", "XII",
  ];
  return romans[monthIndexZeroBased] ?? "I";
}

