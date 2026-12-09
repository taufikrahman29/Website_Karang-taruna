"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  ShieldCheck,
  UserPlus,
  LayoutDashboard,
} from "lucide-react";
import { HEADER_NAV_GROUPS } from "@/lib/navigation";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { MobileNavDrawer } from "@/components/layout/MobileNavDrawer";

interface PublicNavbarProps {
  orgName?: string;
  logoUrl?: string | null;
  tagline?: string;
  isLoggedIn?: boolean;
  userName?: string | null;
}

export function PublicNavbar({
  orgName = "Karang Taruna Kecamatan Cikancung",
  logoUrl = "/images/logo-karang-taruna.png",
  tagline = "Kolaborasi • Kepedulian • Pengabdian • Pemberdayaan",
  isLoggedIn = false,
  userName = null,
}: PublicNavbarProps) {
  const pathname = usePathname();
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-[#071B4D]/95 backdrop-blur-md">
      {/* Institutional Top Bar */}
      <div className="bg-[#071B4D] text-white border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 truncate">
            <span className="inline-block h-2 w-2 rounded-full bg-[#38BDF8] shrink-0" />
            <span className="font-medium tracking-wide text-slate-200 truncate">
              {tagline}
            </span>
          </div>
          <div className="hidden md:flex items-center gap-4 shrink-0">
            <Link
              href="/anggota/daftar"
              className="inline-flex items-center gap-1.5 text-slate-200 hover:text-[#38BDF8] transition-colors font-medium"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Registrasi Anggota</span>
            </Link>
            <span className="text-white/20">|</span>
            <Link
              href={isLoggedIn ? "/admin" : "/login"}
              className="inline-flex items-center gap-1.5 text-[#38BDF8] hover:text-sky-200 transition-colors font-semibold"
            >
              {isLoggedIn ? (
                <>
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span>Dashboard ({userName})</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Portal Admin</span>
                </>
              )}
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div ref={navRef} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-3 shrink-0 group">
            <img
              src={logoUrl || "/images/logo-karang-taruna.png"}
              alt="Logo Karang Taruna Kecamatan Cikancung"
              className="h-10 w-10 object-contain drop-shadow-xs transition-transform group-hover:scale-105"
            />
            <div className="leading-tight">
              <div className="font-heading text-sm sm:text-base font-extrabold text-[#071B4D] dark:text-white tracking-tight">
                KARANG TARUNA
              </div>
              <div className="text-[11px] sm:text-xs font-semibold text-[#1D4ED8] dark:text-[#38BDF8] tracking-wide">
                {orgName.replace("Karang Taruna ", "")}
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden lg:flex items-center gap-1"
          >
            {HEADER_NAV_GROUPS.map((group) => {
              if (group.href) {
                const active = pathname === group.href;
                return (
                  <Link
                    key={group.label}
                    href={group.href}
                    className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
                      active
                        ? "bg-[#071B4D] text-white dark:bg-[#1D4ED8]"
                        : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10"
                    }`}
                  >
                    {group.label}
                  </Link>
                );
              }

              const isOpen = openDropdown === group.label;
              const anyChildActive = group.items?.some(
                (i) => pathname === i.href || pathname.startsWith(`${i.href}/`)
              );

              return (
                <div key={group.label} className="relative">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenDropdown(isOpen ? null : group.label)
                    }
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                      anyChildActive || isOpen
                        ? "bg-slate-100 dark:bg-white/10 text-[#071B4D] dark:text-[#38BDF8]"
                        : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10"
                    }`}
                    aria-expanded={isOpen}
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isOpen && group.items && (
                    <div className="absolute left-0 mt-2 w-80 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0C1836] p-2 shadow-2xl animate-fade-up z-50">
                      {group.items.map((item) => {
                        const active =
                          pathname === item.href ||
                          pathname.startsWith(`${item.href}/`);
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setOpenDropdown(null)}
                            className={`block rounded-xl px-3.5 py-2.5 transition-colors ${
                              active
                                ? "bg-[#1D4ED8]/10 text-[#1D4ED8] dark:text-blue-300"
                                : "hover:bg-slate-50 dark:hover:bg-slate-800/70"
                            }`}
                          >
                            <div className="text-sm font-semibold text-slate-900 dark:text-white">
                              {item.label}
                            </div>
                            {item.description && (
                              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                {item.description}
                              </div>
                            )}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/anggota/daftar"
              className="hidden lg:inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#0EA5E9] px-3.5 py-2 text-xs sm:text-sm font-bold text-white hover:opacity-95 transition-all shadow-sm"
            >
              <UserPlus className="h-4 w-4" />
              <span>Gabung Anggota</span>
            </Link>

            {/* Modern Animated Hamburger Trigger (Mobile & Tablet) */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
              className="lg:hidden relative flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 dark:border-white/15 bg-[#071B4D] text-white shadow-sm transition-all duration-200 hover:bg-[#0C276B] active:scale-95 cursor-pointer"
            >
              <span className="flex h-4 w-5 flex-col items-end justify-between">
                <span
                  className={`block h-[2px] w-full rounded-full bg-white transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    mobileMenuOpen ? "translate-y-[7px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`block h-[2px] rounded-full bg-[#38BDF8] transition-all duration-200 ${
                    mobileMenuOpen ? "w-0 opacity-0" : "w-3.5 opacity-100"
                  }`}
                />
                <span
                  className={`block h-[2px] w-full rounded-full bg-white transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    mobileMenuOpen ? "-translate-y-[7px] -rotate-45" : ""
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Unified Dark Navy Glassmorphism Mobile Drawer */}
      <MobileNavDrawer
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        orgName={orgName}
        logoUrl={logoUrl}
        isLoggedIn={isLoggedIn}
        userName={userName}
      />
    </header>
  );
}

