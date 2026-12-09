"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  History,
  Home,
  Image as ImageIcon,
  Landmark,
  Layers,
  LayoutDashboard,
  MessageSquarePlus,
  Network,
  Newspaper,
  PhoneCall,
  ShieldCheck,
  Store,
  Target,
  UserPlus,
  X,
} from "lucide-react";

interface SubMenuItem {
  label: string;
  href: string;
  description: string;
  icon: React.ElementType;
}

interface MainMenuItem {
  id: string;
  label: string;
  href?: string;
  icon: React.ElementType;
  subItems?: SubMenuItem[];
}

const MOBILE_MENU_ITEMS: MainMenuItem[] = [
  {
    id: "beranda",
    label: "BERANDA",
    href: "/",
    icon: Home,
  },
  {
    id: "profil",
    label: "PROFIL",
    icon: Building2,
    subItems: [
      {
        label: "Sejarah Organisasi",
        href: "/tentang-kami#sejarah",
        description: "Jejak pembentukan & kiprah pemuda",
        icon: History,
      },
      {
        label: "Visi & Misi",
        href: "/tentang-kami#visi-misi",
        description: "Arah gerak dan tujuan organisasi",
        icon: Target,
      },
      {
        label: "Struktur Kecamatan",
        href: "/kepengurusan?level=KECAMATAN",
        description: "Pengurus harian & bidang kerja",
        icon: Network,
      },
      {
        label: "Struktur Kelurahan",
        href: "/desa",
        description: "Direktori unit kelurahan / desa",
        icon: Landmark,
      },
    ],
  },
  {
    id: "layanan",
    label: "LAYANAN",
    icon: Layers,
    subItems: [
      {
        label: "Galeri",
        href: "/galeri",
        description: "Dokumentasi foto & video resmi",
        icon: ImageIcon,
      },
      {
        label: "UMKM",
        href: "/pemberdayaan",
        description: "Karya & ekonomi kreatif pemuda",
        icon: Store,
      },
      {
        label: "Event & Kegiatan",
        href: "/agenda",
        description: "Kalender agenda & pendaftaran",
        icon: CalendarDays,
      },
    ],
  },
  {
    id: "berita",
    label: "BERITA",
    href: "/berita",
    icon: Newspaper,
  },
  {
    id: "kontak",
    label: "KONTAK",
    href: "/hubungi-kami",
    icon: PhoneCall,
  },
];

interface MobileNavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  orgName?: string;
  logoUrl?: string | null;
  isLoggedIn?: boolean;
  userName?: string | null;
}

export function MobileNavDrawer({
  isOpen,
  onClose,
  orgName = "Karang Taruna Kecamatan Cikancung",
  logoUrl = "/images/logo-karang-taruna.png",
  isLoggedIn = false,
  userName = null,
}: MobileNavDrawerProps) {
  const pathname = usePathname();

  const initialAccordion = () => {
    if (
      pathname.startsWith("/tentang-kami") ||
      pathname.startsWith("/kepengurusan") ||
      pathname.startsWith("/desa")
    ) {
      return "profil";
    }
    if (
      pathname.startsWith("/galeri") ||
      pathname.startsWith("/pemberdayaan") ||
      pathname.startsWith("/agenda")
    ) {
      return "layanan";
    }
    return "profil";
  };

  const [expandedGroup, setExpandedGroup] = useState<string | null>(initialAccordion);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const toggleGroup = (id: string) => {
    setExpandedGroup((prev) => (prev === id ? null : id));
  };

  const isRouteActive = (href: string) => {
    const cleanHref = href.split("#")[0].split("?")[0];
    if (cleanHref === "/") return pathname === "/";
    return pathname === cleanHref || pathname.startsWith(`${cleanHref}/`);
  };

  const isGroupActive = (item: MainMenuItem) => {
    if (item.href) return isRouteActive(item.href);
    return item.subItems?.some((sub) => isRouteActive(sub.href)) ?? false;
  };

  return (
    <div
      className={`lg:hidden fixed inset-0 z-[70] transition-opacity duration-300 ${
        isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      }`}
      aria-hidden={!isOpen}
    >
      {/* Glassmorphic Dark Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-[#020617]/75 backdrop-blur-sm"
      />

      {/* Slide-In Navigation Panel (Optimized for 390 x 844 px and all smartphones) */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Menu Navigasi Mobile"
        className={`relative ml-auto flex h-full w-full max-w-[390px] flex-col overflow-hidden border-l border-white/10 bg-gradient-to-b from-[#040B1F] via-[#071B4D] to-[#040C24] text-white shadow-[-20px_0_60px_rgba(2,6,23,0.7)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Subtle Ambient Electric-Blue Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[#2563EB]/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-16 -left-24 h-56 w-56 rounded-full bg-[#0EA5E9]/15 blur-3xl"
        />

        {/* Drawer Header */}
        <div className="relative z-10 flex items-center justify-between gap-3 border-b border-white/10 bg-white/[0.03] px-5 py-4 backdrop-blur-xl">
          <Link
            href="/"
            onClick={onClose}
            className="flex items-center gap-3 min-w-0"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.07] p-1.5 shadow-inner">
              <img
                src={logoUrl || "/images/logo-karang-taruna.png"}
                alt="Logo Karang Taruna"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="min-w-0 leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8] shadow-[0_0_8px_#38BDF8]" />
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#38BDF8]">
                  Portal Resmi
                </span>
              </div>
              <div className="font-heading truncate text-sm font-extrabold tracking-tight text-white">
                KARANG TARUNA
              </div>
              <div className="truncate text-[11px] font-medium text-slate-300">
                {orgName.replace("Karang Taruna ", "")}
              </div>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu navigasi"
            className="group flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.06] text-slate-200 backdrop-blur-md transition-all duration-200 hover:border-[#38BDF8]/60 hover:bg-[#1D4ED8]/35 hover:text-white active:scale-95 cursor-pointer"
          >
            <X className="h-5 w-5 transition-transform duration-300 group-hover:rotate-90" />
          </button>
        </div>

        {/* Scrollable Primary Accordion Menu (Comfortable Spacing & One-Handed Ergonomics) */}
        <nav
          aria-label="Navigasi Utama Mobile"
          className="relative z-10 flex-1 overflow-y-auto px-4 py-5 space-y-2.5"
        >
          <div className="px-2 pb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
            Menu Navigasi
          </div>

          {MOBILE_MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const groupActive = isGroupActive(item);

            if (item.href) {
              const active = isRouteActive(item.href);
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={onClose}
                  className={`group flex min-h-[54px] items-center justify-between rounded-2xl border px-3.5 py-3 transition-all duration-200 active:scale-[0.99] ${
                    active
                      ? "border-[#38BDF8]/50 bg-gradient-to-r from-[#1D4ED8]/45 via-[#1D4ED8]/25 to-[#0EA5E9]/15 text-white shadow-[0_8px_24px_rgba(29,78,216,0.28)]"
                      : "border-white/[0.07] bg-white/[0.035] text-slate-100 hover:border-white/20 hover:bg-white/[0.08]"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors duration-200 ${
                        active
                          ? "bg-[#38BDF8] text-[#040B1F] shadow-[0_0_16px_rgba(56,189,248,0.45)]"
                          : "bg-white/[0.07] text-[#38BDF8] group-hover:bg-[#1D4ED8]/40 group-hover:text-white"
                      }`}
                    >
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <span className="font-heading text-[14px] font-bold tracking-[0.06em]">
                      {item.label}
                    </span>
                  </div>
                  <ChevronRight
                    className={`h-4 w-4 transition-transform duration-200 ${
                      active
                        ? "text-[#38BDF8] translate-x-0.5"
                        : "text-slate-400 group-hover:text-white group-hover:translate-x-0.5"
                    }`}
                  />
                </Link>
              );
            }

            const isExpanded = expandedGroup === item.id;

            return (
              <div
                key={item.id}
                className={`overflow-hidden rounded-2xl border transition-colors duration-200 ${
                  isExpanded || groupActive
                    ? "border-[#38BDF8]/35 bg-white/[0.055] shadow-[0_10px_28px_rgba(4,11,31,0.45)]"
                    : "border-white/[0.07] bg-white/[0.035]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleGroup(item.id)}
                  aria-expanded={isExpanded}
                  className="group flex min-h-[54px] w-full items-center justify-between px-3.5 py-3 text-left transition-colors duration-200 hover:bg-white/[0.04] active:scale-[0.99] cursor-pointer"
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors duration-200 ${
                        groupActive || isExpanded
                          ? "bg-gradient-to-br from-[#2563EB] to-[#38BDF8] text-white shadow-[0_0_16px_rgba(37,99,235,0.45)]"
                          : "bg-white/[0.07] text-[#38BDF8] group-hover:bg-[#1D4ED8]/40 group-hover:text-white"
                      }`}
                    >
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-heading text-[14px] font-bold tracking-[0.06em] text-white">
                        {item.label}
                      </span>
                      {groupActive && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
                      )}
                    </div>
                  </div>
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors duration-200 ${
                      isExpanded
                        ? "bg-[#38BDF8]/15 text-[#38BDF8]"
                        : "text-slate-400 group-hover:text-white"
                    }`}
                  >
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-300 ease-out ${
                        isExpanded ? "rotate-180" : "rotate-0"
                      }`}
                    />
                  </span>
                </button>

                {/* Smooth CSS Grid Accordion */}
                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isExpanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="border-t border-white/[0.07] px-3 py-2.5 space-y-1.5 bg-[#03091B]/45">
                      {item.subItems?.map((sub) => {
                        const SubIcon = sub.icon;
                        const subActive = isRouteActive(sub.href);
                        return (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            onClick={onClose}
                            className={`group flex min-h-[48px] items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-200 active:scale-[0.99] ${
                              subActive
                                ? "bg-[#1D4ED8]/35 text-white ring-1 ring-[#38BDF8]/40"
                                : "text-slate-200 hover:bg-white/[0.07] hover:text-white"
                            }`}
                          >
                            <span
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                                subActive
                                  ? "bg-[#38BDF8] text-[#040B1F]"
                                  : "bg-white/[0.06] text-sky-300 group-hover:bg-[#1D4ED8]/50 group-hover:text-white"
                              }`}
                            >
                              <SubIcon className="h-4 w-4" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="text-[13px] font-semibold leading-snug">
                                {sub.label}
                              </div>
                              <div className="truncate text-[11px] text-slate-400">
                                {sub.description}
                              </div>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </nav>

        {/* Bottom Thumb-Zone Quick Actions (One-Handed Accessibility) */}
        <div className="relative z-10 border-t border-white/10 bg-[#030818]/85 px-4 pt-3.5 pb-5 backdrop-blur-xl space-y-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <Link
              href="/aspirasi"
              onClick={onClose}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#0EA5E9] px-3 py-2 text-xs font-bold text-white shadow-[0_8px_20px_rgba(14,165,233,0.3)] transition-all hover:opacity-95 active:scale-[0.98]"
            >
              <MessageSquarePlus className="h-4 w-4 shrink-0" />
              <span>Aspirasi Digital</span>
            </Link>
            <Link
              href="/anggota/daftar"
              onClick={onClose}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-bold text-white transition-all hover:border-[#38BDF8]/50 hover:bg-white/[0.12] active:scale-[0.98]"
            >
              <UserPlus className="h-4 w-4 shrink-0 text-[#38BDF8]" />
              <span>Daftar Anggota</span>
            </Link>
          </div>

          <Link
            href={isLoggedIn ? "/admin" : "/login"}
            onClick={onClose}
            className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-[#38BDF8]/40 hover:bg-white/[0.08] hover:text-white"
          >
            <span className="flex items-center gap-2 truncate">
              {isLoggedIn ? (
                <>
                  <LayoutDashboard className="h-4 w-4 text-[#38BDF8] shrink-0" />
                  <span className="truncate">
                    Dashboard Admin {userName ? `(${userName})` : ""}
                  </span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4 text-[#38BDF8] shrink-0" />
                  <span>Portal Admin Pengurus</span>
                </>
              )}
            </span>
            <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
          </Link>
        </div>
      </aside>
    </div>
  );
}

