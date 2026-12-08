"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  IdCard,
  LayoutDashboard,
  Menu,
  Newspaper,
  ShieldCheck,
  Store,
  UserPlus,
  X,
} from "lucide-react";
import { ALL_15_MENUS } from "@/lib/navigation";

interface MobileBottomNavProps {
  isLoggedIn?: boolean;
  userName?: string | null;
}

export function MobileBottomNav({
  isLoggedIn = false,
  userName = null,
}: MobileBottomNavProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const isHome = pathname === "/";
  const isBerita = pathname === "/berita" || pathname.startsWith("/berita/");
  const isDaftar = pathname.startsWith("/anggota");
  const isUmkm =
    pathname === "/pemberdayaan" || pathname === "/program/pemuda-berdaya";

  return (
    <>
      {/* Full 15-Menu Bottom Sheet Drawer */}
      {menuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs flex items-end"
          onClick={() => setMenuOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-white dark:bg-[#071B4D] border-t border-slate-200 dark:border-white/15 p-5 pb-28 max-h-[82vh] overflow-y-auto shadow-2xl animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200 dark:border-white/10">
              <div>
                <div className="font-heading text-sm font-extrabold text-[#071B4D] dark:text-white">
                  Navigasi Portal Digital
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-300">
                  Karang Taruna Kecamatan Cikancung
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="h-8 w-8 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center text-slate-600 dark:text-white cursor-pointer"
                aria-label="Tutup menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-3">
              <Link
                href="/anggota/daftar"
                className="flex items-center justify-center gap-1.5 rounded-xl bg-[#38BDF8] px-3 py-2.5 text-xs font-bold text-[#071B4D]"
              >
                <UserPlus className="h-4 w-4" />
                <span>Daftar Anggota</span>
              </Link>
              <Link
                href={isLoggedIn ? "/admin" : "/login"}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-[#1D4ED8] px-3 py-2.5 text-xs font-bold text-white"
              >
                {isLoggedIn ? (
                  <>
                    <LayoutDashboard className="h-4 w-4" />
                    <span className="truncate">{userName || "Dashboard"}</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    <span>Portal Admin</span>
                  </>
                )}
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-2 mb-4">
              <Link
                href="/aspirasi"
                className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white"
              >
                <span>Aspirasi Digital</span>
              </Link>
              <Link
                href="/aspirasi/tracking"
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/20 px-3 py-2 text-xs font-bold text-[#071B4D] dark:text-white"
              >
                <span>Lacak Tiket</span>
              </Link>
            </div>

            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              15 Menu Utama
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {ALL_15_MENUS.map((item, idx) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-[#071B4D] text-white dark:bg-[#1D4ED8]"
                        : "bg-slate-50 dark:bg-white/5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10"
                    }`}
                  >
                    <span className="text-[10px] font-bold opacity-60">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Floating Bottom Navigation Dock (Mobile & Tablet) */}
      <nav
        aria-label="Navigasi Bawah Seluler"
        className="lg:hidden fixed bottom-3 inset-x-3 z-50 flex justify-center pointer-events-none"
      >
        <div className="pointer-events-auto w-full max-w-md rounded-[28px] bg-white/95 dark:bg-[#0C1836]/95 backdrop-blur-md border border-slate-200/80 dark:border-slate-700/80 shadow-[0_12px_36px_rgba(7,27,77,0.18)] px-2 h-[68px] grid grid-cols-5 items-center">
          {/* 1. Beranda */}
          <Link
            href="/"
            className={`flex flex-col items-center justify-center gap-1 py-1 transition-colors ${
              isHome
                ? "text-[#1D4ED8] dark:text-[#38BDF8]"
                : "text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            }`}
          >
            <Home className="h-5 w-5" strokeWidth={isHome ? 2.4 : 2} />
            <span className="text-[10px] font-extrabold tracking-wide uppercase">
              Beranda
            </span>
          </Link>

          {/* 2. Berita */}
          <Link
            href="/berita"
            className={`flex flex-col items-center justify-center gap-1 py-1 transition-colors ${
              isBerita
                ? "text-[#1D4ED8] dark:text-[#38BDF8]"
                : "text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            }`}
          >
            <Newspaper className="h-5 w-5" strokeWidth={isBerita ? 2.4 : 2} />
            <span className="text-[10px] font-extrabold tracking-wide uppercase">
              Berita
            </span>
          </Link>

          {/* 3. Center Elevated Action: Daftar */}
          <Link
            href="/anggota/daftar"
            className="flex flex-col items-center justify-end pb-1.5 relative group"
          >
            <span
              className={`-mt-9 mb-1 h-14 w-14 rounded-full flex items-center justify-center ring-4 ring-white dark:ring-[#0C1836] shadow-lg transition-transform group-active:scale-95 ${
                isDaftar
                  ? "bg-[#38BDF8] text-[#071B4D]"
                  : "bg-gradient-to-br from-[#071B4D] via-[#1D4ED8] to-[#38BDF8] text-white"
              }`}
            >
              <IdCard className="h-6 w-6" />
            </span>
            <span
              className={`text-[10px] font-extrabold tracking-wide uppercase ${
                isDaftar
                  ? "text-[#1D4ED8] dark:text-[#38BDF8]"
                  : "text-[#071B4D] dark:text-white"
              }`}
            >
              Daftar
            </span>
          </Link>

          {/* 4. UMKM / Pemberdayaan */}
          <Link
            href="/pemberdayaan"
            className={`flex flex-col items-center justify-center gap-1 py-1 transition-colors ${
              isUmkm
                ? "text-[#1D4ED8] dark:text-[#38BDF8]"
                : "text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            }`}
          >
            <Store className="h-5 w-5" strokeWidth={isUmkm ? 2.4 : 2} />
            <span className="text-[10px] font-extrabold tracking-wide uppercase">
              UMKM
            </span>
          </Link>

          {/* 5. Menu (Opens 15-Menu Drawer) */}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            className={`flex flex-col items-center justify-center gap-1 py-1 transition-colors cursor-pointer ${
              menuOpen
                ? "text-[#1D4ED8] dark:text-[#38BDF8]"
                : "text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            }`}
          >
            {menuOpen ? (
              <X className="h-5 w-5" strokeWidth={2.4} />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={2} />
            )}
            <span className="text-[10px] font-extrabold tracking-wide uppercase">
              Menu
            </span>
          </button>
        </div>
      </nav>
    </>
  );
}

