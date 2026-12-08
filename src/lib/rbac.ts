import type { Role } from "@prisma/client";

export type AdminModule =
  | "overview"
  | "news"
  | "agenda"
  | "programs"
  | "officials"
  | "members"
  | "villages"
  | "letters"
  | "archive"
  | "reports"
  | "aspirations"
  | "partnerships"
  | "gallery"
  | "transparency"
  | "achievements"
  | "users"
  | "settings"
  | "audit"
  | "backup";

export type PermissionAction = "read" | "write" | "delete" | "verify";

const ALL_ACTIONS: PermissionAction[] = ["read", "write", "delete", "verify"];

export const ROLE_LABELS: Record<Role, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN_KECAMATAN: "Admin Kecamatan",
  SEKRETARIAT: "Sekretariat",
  ADMIN_DESA: "Admin Desa",
  HUMAS: "Humas & Publikasi",
  BENDAHARA: "Bendahara",
  PENGUNJUNG: "Pengunjung",
};

const PERMISSION_MATRIX: Record<Role, Partial<Record<AdminModule, PermissionAction[]>>> = {
  SUPER_ADMIN: {
    overview: ALL_ACTIONS,
    news: ALL_ACTIONS,
    agenda: ALL_ACTIONS,
    programs: ALL_ACTIONS,
    officials: ALL_ACTIONS,
    members: ALL_ACTIONS,
    villages: ALL_ACTIONS,
    letters: ALL_ACTIONS,
    archive: ALL_ACTIONS,
    reports: ALL_ACTIONS,
    aspirations: ALL_ACTIONS,
    partnerships: ALL_ACTIONS,
    gallery: ALL_ACTIONS,
    transparency: ALL_ACTIONS,
    achievements: ALL_ACTIONS,
    users: ALL_ACTIONS,
    settings: ALL_ACTIONS,
    audit: ["read"],
    backup: ["read"],
  },
  ADMIN_KECAMATAN: {
    overview: ["read"],
    news: ALL_ACTIONS,
    agenda: ALL_ACTIONS,
    programs: ALL_ACTIONS,
    officials: ALL_ACTIONS,
    members: ALL_ACTIONS,
    villages: ALL_ACTIONS,
    letters: ALL_ACTIONS,
    archive: ALL_ACTIONS,
    reports: ALL_ACTIONS,
    aspirations: ALL_ACTIONS,
    partnerships: ALL_ACTIONS,
    gallery: ALL_ACTIONS,
    transparency: ["read", "write"],
    achievements: ALL_ACTIONS,
    users: ["read", "write"],
    settings: ["read", "write"],
    audit: ["read"],
  },
  SEKRETARIAT: {
    overview: ["read"],
    officials: ["read", "write", "delete"],
    members: ["read", "write", "delete"],
    villages: ["read"],
    agenda: ["read", "write"],
    letters: ["read", "write", "delete"],
    archive: ["read", "write", "delete"],
    reports: ["read", "verify"],
    aspirations: ["read", "write"],
  },
  ADMIN_DESA: {
    overview: ["read"],
    villages: ["read", "write"], // Strictly scoped to session.villageId in API
    officials: ["read", "write", "delete"], // Scoped to session.villageId
    members: ["read", "write", "delete"], // Scoped to session.villageId
    reports: ["read", "write", "delete"], // Scoped to session.villageId
    news: ["read", "write"], // Scoped to session.villageId
    agenda: ["read", "write"], // Scoped to session.villageId
    gallery: ["read", "write"], // Scoped to session.villageId
  },
  HUMAS: {
    overview: ["read"],
    news: ["read", "write", "delete"],
    gallery: ["read", "write", "delete"],
    programs: ["read", "write"],
    agenda: ["read", "write"],
    achievements: ["read", "write"],
    partnerships: ["read"],
  },
  BENDAHARA: {
    overview: ["read"],
    transparency: ["read", "write", "delete"],
    reports: ["read", "verify"],
    programs: ["read"],
    partnerships: ["read"],
    archive: ["read", "write"],
  },
  PENGUNJUNG: {},
};

export function hasPermission(
  role: Role | undefined | null,
  module: AdminModule,
  action: PermissionAction = "read"
): boolean {
  if (!role) return false;
  const allowed = PERMISSION_MATRIX[role]?.[module];
  if (!allowed) return false;
  return allowed.includes(action);
}

export function canAccessAdmin(role: Role | undefined | null): boolean {
  if (!role) return false;
  return role !== "PENGUNJUNG";
}

export function getAllowedModules(role: Role): AdminModule[] {
  const perms = PERMISSION_MATRIX[role] ?? {};
  return (Object.keys(perms) as AdminModule[]).filter(
    (mod) => (perms[mod]?.length ?? 0) > 0
  );
}

