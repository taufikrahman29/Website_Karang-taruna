"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Archive,
  Bell,
  Building2,
  CalendarDays,
  ExternalLink,
  FileCheck2,
  Handshake,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Newspaper,
  Scale,
  Search,
  Settings,
  Shield,
  UserCog,
  Users,
  X,
} from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import { hasPermission, ROLE_LABELS, type AdminModule } from "@/lib/rbac";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Badge } from "@/components/ui/badge";

interface SidebarItem {
  label: string;
  href: string;
  module: AdminModule;
  icon: React.ElementType;
}

const SIDEBAR_ITEMS: SidebarItem[] = [
  { label: "Overview", href: "/admin", module: "overview", icon: LayoutDashboard },
  { label: "Manajemen Berita", href: "/admin/berita", module: "news", icon: Newspaper },
  { label: "Manajemen Agenda", href: "/admin/agenda", module: "agenda", icon: CalendarDays },
  { label: "Manajemen Program", href: "/admin/program", module: "programs", icon: Layers },
  { label: "Manajemen Pengurus", href: "/admin/pengurus", module: "officials", icon: UserCog },
  { label: "Data Anggota", href: "/admin/anggota", module: "members", icon: Users },
  { label: "Karang Taruna Desa", href: "/admin/desa", module: "villages", icon: Building2 },
  { label: "Manajemen Surat", href: "/admin/surat", module: "letters", icon: Mail },
  { label: "Arsip Dokumen", href: "/admin/arsip", module: "archive", icon: Archive },
  { label: "Laporan Kegiatan", href: "/admin/laporan", module: "reports", icon: FileCheck2 },
  { label: "Aspirasi", href: "/admin/aspirasi", module: "aspirations", icon: MessageSquare },
  { label: "Kemitraan", href: "/admin/kemitraan", module: "partnerships", icon: Handshake },
  { label: "Galeri", href: "/admin/galeri", module: "gallery", icon: ImageIcon },
  { label: "Transparansi", href: "/admin/transparansi", module: "transparency", icon: Scale },
  { label: "User Management", href: "/admin/users", module: "users", icon: Shield },
  { label: "Website Settings", href: "/admin/pengaturan", module: "settings", icon: Settings },
];

export function AdminShell({
  session,
  logoUrl = "/images/logo-karang-taruna.png",
  children,
}: {
  session: SessionUser;
  logoUrl?: string | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<
    Array<{ type: string; label: string; href: string }>
  >([]);
  const [notifications, setNotifications] = useState<
    Array<{ label: string; href: string }>
  >([]);
  const [notifOpen, setNotifOpen] = useState(false);

  const visibleItems = SIDEBAR_ITEMS.filter((item) =>
    hasPermission(session.role, item.module, "read")
  );

  const visibleSearchResults =
    searchQuery.trim().length >= 2 ? searchResults : [];

  useEffect(() => {
    fetch("/api/admin/overview")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.notifications) setNotifications(d.notifications);
      })
      .catch(() => {});
  }, [pathname]);

  useEffect(() => {
    if (searchQuery.trim().length < 2) return;
    const timer = setTimeout(() => {
      fetch(`/api/admin/overview?q=${encodeURIComponent(searchQuery.trim())}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.searchResults) setSearchResults(d.searchResults);
        })
        .catch(() => {});
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });
    } finally {
      window.location.assign("/login");
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F5F7FB] dark:bg-[#060D1F]">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-72 shrink-0 bg-[#071B4D] text-white flex flex-col border-r border-white/10 transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
          <Link href="/admin" className="flex items-center gap-3">
            <img
              src={logoUrl || "/images/logo-karang-taruna.png"}
              alt="Logo"
              className="h-9 w-9 object-contain"
            />
            <div className="leading-tight">
              <div className="font-heading text-sm font-extrabold">
                ADMIN PORTAL
              </div>
              <div className="text-[11px] text-[#38BDF8] font-semibold">
                KT Kec. Cikancung
              </div>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 text-slate-300 hover:text-white"
            aria-label="Tutup sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* User role banner */}
        <div className="px-4 py-3 border-b border-white/10 bg-white/5">
          <div className="text-xs font-bold text-white truncate">{session.name}</div>
          <div className="flex items-center gap-1.5 mt-1">
            <Badge variant="gold">{ROLE_LABELS[session.role]}</Badge>
            {session.villageName && (
              <span className="text-[10px] text-slate-300 truncate">
                {session.villageName}
              </span>
            )}
          </div>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {visibleItems.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#1D4ED8] text-white shadow-sm"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-1.5 shrink-0">
          <Link
            href="/"
            className="flex items-center justify-between rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <span>Lihat Portal Publik</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/20 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-[#0C1836]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-xl">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer"
              aria-label="Buka menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Global Search */}
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Global search (berita, anggota, desa, surat)..."
                className="h-9 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-9 pr-3 text-xs focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              />
              {visibleSearchResults.length > 0 && (
                <div className="absolute left-0 right-0 mt-1.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0C1836] shadow-xl p-2 z-50 space-y-1">
                  {visibleSearchResults.map((res, idx) => (
                    <Link
                      key={idx}
                      href={res.href}
                      onClick={() => {
                        setSearchQuery("");
                        setSearchResults([]);
                      }}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-xs hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <span className="font-semibold truncate">{res.label}</span>
                      <Badge variant="blue">{res.type}</Badge>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Notifikasi"
              >
                <Bell className="h-4 w-4" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-[#38BDF8] text-[#071B4D] text-[10px] font-bold flex items-center justify-center">
                    {notifications.length}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0C1836] shadow-2xl p-3 z-50 space-y-2">
                  <div className="text-xs font-bold text-slate-900 dark:text-white px-1">
                    Notifikasi Sistem
                  </div>
                  {notifications.length === 0 ? (
                    <p className="text-xs text-slate-500 px-1 py-2">
                      Tidak ada item yang menunggu tindakan.
                    </p>
                  ) : (
                    notifications.map((n, i) => (
                      <Link
                        key={i}
                        href={n.href}
                        onClick={() => setNotifOpen(false)}
                        className="block rounded-xl bg-slate-50 dark:bg-slate-900 p-2.5 text-xs font-medium hover:bg-[#1D4ED8]/10"
                      >
                        {n.label}
                      </Link>
                    ))
                  )}
                </div>
              )}
            </div>

            <ThemeToggle />
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

