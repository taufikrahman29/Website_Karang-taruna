"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  IdCard,
  Menu,
  Newspaper,
  Store,
  X,
} from "lucide-react";
import { MobileNavDrawer } from "@/components/layout/MobileNavDrawer";

interface MobileBottomNavProps {
  orgName?: string;
  logoUrl?: string | null;
  isLoggedIn?: boolean;
  userName?: string | null;
}

export function MobileBottomNav({
  orgName = "Karang Taruna Kecamatan Cikancung",
  logoUrl = "/images/logo-karang-taruna.png",
  isLoggedIn = false,
  userName = null,
}: MobileBottomNavProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const isHome = pathname === "/";
  const isBerita = pathname === "/berita" || pathname.startsWith("/berita/");
  const isDaftar = pathname.startsWith("/anggota");
  const isUmkm =
    pathname === "/pemberdayaan" || pathname === "/program/pemuda-berdaya";

  return (
    <>
      {/* Redesigned Dark Navy Glassmorphism Mobile Menu Drawer */}
      <MobileNavDrawer
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        orgName={orgName}
        logoUrl={logoUrl}
        isLoggedIn={isLoggedIn}
        userName={userName}
      />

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

