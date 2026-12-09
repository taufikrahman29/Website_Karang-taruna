"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, Compass, Layers, MessageSquarePlus, UserPlus } from "lucide-react";

interface HeroBannerSectionProps {
  orgName?: string | null;
  logoUrl?: string | null;
  description?: string | null;
}

export function HeroBannerSection({
  orgName = "Karang Taruna Kecamatan Cikancung",
  logoUrl = "/images/logo-karang-taruna.png",
  description,
}: HeroBannerSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) {
      el.style.setProperty("--hero-scroll", "0px");
      return;
    }

    let rafId = 0;

    const updateParallax = () => {
      rafId = 0;
      const y = Math.min(Math.max(window.scrollY, 0), 600);
      el.style.setProperty("--hero-scroll", `${y.toFixed(1)}px`);
    };

    const handleScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };

    updateParallax();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const shortRegion =
    orgName?.replace("Karang Taruna ", "").toUpperCase() || "KECAMATAN CIKANCUNG";

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-gradient-to-r from-[#041133] via-[#051842] to-[#041236] text-white"
    >
      {/* Subtle Mega-Mendung / Cloud Decorative Texture on Right Navy Zone */}
      <svg
        aria-hidden="true"
        viewBox="0 0 420 520"
        className="pointer-events-none absolute right-0 top-0 h-full w-64 sm:w-80 lg:w-[440px] opacity-[0.11] text-[#38BDF8]"
        fill="none"
      >
        <path
          d="M310 -10c45 18 75 55 75 96 0 45-42 74-96 74-42 0-76 26-76 58 0 36 38 62 88 62 58 0 105 34 105 82 0 44-44 74-102 74-52 0-92 32-92 78"
          stroke="currentColor"
          strokeWidth="2.5"
        />
        <path
          d="M360 30c34 14 55 42 55 74 0 34-30 56-70 56-32 0-58 20-58 44 0 28 28 46 66 46 44 0 78 26 78 62 0 34-34 56-78 56-38 0-68 24-68 58"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <path
          d="M250 110c-30 0-54 18-54 40s24 40 54 40c22 0 40 14 40 30s-18 30-40 30c-34 0-62 20-62 46"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>

      {/* Ambient Sky Glow Behind Right Column */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-6%] top-[-18%] h-80 w-80 rounded-full bg-[#1D4ED8]/30 blur-3xl"
      />

      {/* DESKTOP & MOBILE UNIFIED HERO STAGE */}
      <div className="relative mx-auto max-w-[1440px] lg:min-h-[540px] xl:min-h-[590px] flex flex-col justify-between">
        {/* LEFT SCENIC PHOTOGRAPH LAYER:
            - Mobile/Tablet (< lg): Full-width natural 560x429 aspect at top so Pak Ridwan, flag, mountain & mosque are 100% uncropped.
            - Desktop (lg+): Absolute left 60% background with smooth horizontal feather fade into the navy right panel. */}
        <div
          aria-hidden="true"
          className="relative w-full aspect-[560/429] lg:aspect-auto lg:absolute lg:inset-y-0 lg:left-0 lg:w-[60%] overflow-hidden hero-banner-reveal"
          style={{
            transform: "translate3d(0, calc(var(--hero-scroll, 0px) * 0.12), 0) scale(1.02)",
            willChange: "transform",
          }}
        >
          <img
            src="/images/hero-scenic-left.jpg"
            alt="Aksi Sosial Karang Taruna Kecamatan Cikancung"
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover object-[22%_top] lg:object-left-top select-none"
          />

          {/* 1. Smooth Drifting Sky Clouds */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[36%] overflow-hidden"
            style={{
              transform: "translate3d(0, calc(var(--hero-scroll, 0px) * 0.08), 0)",
            }}
          >
            <div
              className="hero-cloud-1 absolute left-[8%] top-[2%] h-[70%] w-[52%] rounded-full opacity-35 blur-2xl mix-blend-screen"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(255,255,255,0.68) 0%, rgba(224,242,254,0.22) 55%, transparent 78%)",
              }}
            />
            <div
              className="hero-cloud-2 absolute right-[6%] top-[4%] h-[65%] w-[55%] rounded-full opacity-30 blur-2xl mix-blend-screen"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(255,255,255,0.58) 0%, rgba(186,230,253,0.2) 55%, transparent 78%)",
              }}
            />
          </div>

          {/* 2. Slow Mountain Mist Drifting Behind Mountain Peak */}
          <div className="pointer-events-none absolute left-[46%] top-[6%] h-[30%] w-[46%] overflow-hidden">
            <div
              className="hero-mountain-mist h-full w-full rounded-full blur-xl mix-blend-screen"
              style={{
                background:
                  "radial-gradient(ellipse at 50% 60%, rgba(255,255,255,0.5) 0%, rgba(224,242,254,0.2) 48%, transparent 75%)",
              }}
            />
          </div>

          {/* 3. Gentle Moving Sunlight Rays */}
          <div
            className="hero-sun-rays pointer-events-none absolute -top-[18%] left-[38%] h-[76%] w-[58%] mix-blend-screen"
            style={{
              background:
                "conic-gradient(from 205deg at 65% 18%, transparent 0deg, rgba(255,244,205,0.34) 16deg, transparent 34deg, rgba(255,235,175,0.24) 52deg, transparent 74deg)",
              filter: "blur(10px)",
            }}
          />

          {/* 4. Natural Merah Putih Flag Flutter (measured inside 560x429: left=38.8%, top=6%, w=9.5%, h=16.5%) */}
          <div className="hero-flag-wave pointer-events-none absolute left-[38.8%] top-[6%] h-[16.5%] w-[9.6%] overflow-hidden rounded-xs">
            <div
              className="hero-flag-sheen h-full w-[180%]"
              style={{
                background:
                  "linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.48) 45%, rgba(15,23,42,0.12) 60%, transparent 82%)",
                mixBlendMode: "overlay",
              }}
            />
          </div>

          {/* Seamless Right-Edge Feather Fade into Navy Right Column (Desktop) */}
          <div className="hidden lg:block pointer-events-none absolute inset-y-0 right-0 w-[34%] bg-gradient-to-l from-[#04153B] via-[#04153B]/80 to-transparent" />

          {/* Clean Bottom Gradient Scrim over Button Zone (hides baked mockup bottom bar smoothly while keeping Pak Ridwan clear) */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[23%] bg-gradient-to-t from-[#041436] via-[#041436]/92 to-transparent lg:left-[44%]" />
        </div>

        {/* FOREGROUND CONTENT OVERLAY:
            - Right side on desktop (matching mockup spacing, typography & colors)
            - Cleanly positioned right below the feathered mobile photo on smartphone */}
        <div className="relative z-10 flex flex-1 flex-col justify-between px-4 sm:px-8 lg:px-12 pb-12 sm:pb-14 pt-2 lg:pt-7">
          {/* Top-Right Official Logo + Glowing Aura (Desktop & Tablet) */}
          <div className="hidden lg:flex justify-end">
            <div className="relative flex items-center gap-3">
              <div className="relative h-12 w-12 shrink-0 flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className="hero-logo-glow pointer-events-none absolute left-1/2 top-1/2 h-20 w-20 rounded-full mix-blend-screen"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(255,232,140,0.68) 0%, rgba(56,189,248,0.34) 48%, transparent 74%)",
                  }}
                />
                <img
                  src={logoUrl || "/images/logo-karang-taruna.png"}
                  alt="Logo Karang Taruna"
                  className="relative h-11 w-11 object-contain drop-shadow-[0_4px_14px_rgba(0,0,0,0.5)]"
                />
              </div>
              <div className="leading-tight text-left">
                <div className="font-heading text-sm font-extrabold tracking-wide text-white">
                  KARANG TARUNA
                </div>
                <div className="text-[11px] font-bold tracking-wider text-slate-200">
                  {shortRegion}
                </div>
              </div>
            </div>
          </div>

          {/* Center-Right Hero Headline Block */}
          <div className="lg:ml-auto lg:w-[49%] xl:w-[47%] lg:my-auto py-3 lg:py-4">
            <div className="hero-title-zoom-in space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/35 bg-[#08225A]/80 px-3.5 py-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-slate-100 shadow-sm backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-[#38BDF8] shadow-[0_0_10px_#38BDF8]" />
                <span>Portal Resmi • {shortRegion}</span>
                <span
                  aria-hidden="true"
                  className="inline-flex h-3 w-4 flex-col overflow-hidden rounded-[2px] border border-white/25 shrink-0"
                >
                  <span className="h-1/2 w-full bg-[#DC2626]" />
                  <span className="h-1/2 w-full bg-white" />
                </span>
              </div>

              <h1 className="font-heading font-extrabold uppercase tracking-tight leading-[1.03]">
                <span className="block text-3xl sm:text-4xl lg:text-[44px] xl:text-[50px] text-[#EAB308] drop-shadow-[0_4px_18px_rgba(0,0,0,0.45)]">
                  AKSI SOSIAL
                </span>
                <span className="block text-3xl sm:text-4xl lg:text-[42px] xl:text-[48px] text-[#FACC15] drop-shadow-[0_4px_18px_rgba(0,0,0,0.45)]">
                  KARANG TARUNA
                </span>
                <span className="mt-1 block text-xl sm:text-2xl lg:text-[26px] xl:text-[30px] text-[#38BDF8] tracking-wide">
                  {shortRegion}
                </span>
              </h1>

              <p className="font-heading italic text-base sm:text-lg lg:text-[19px] font-medium text-slate-100">
                “Berbagi untuk Negeri, Bersama Karang Taruna”
              </p>

              <p className="text-xs sm:text-sm text-slate-200/95 leading-relaxed max-w-xl">
                {description?.split("\n")[0] ??
                  "Wadah pengembangan generasi muda yang berorientasi pada penguatan kapasitas kepemudaan, pemberdayaan sosial, pengembangan potensi lokal, serta peningkatan partisipasi masyarakat."}
              </p>
            </div>
          </div>

          {/* Bottom Action Buttons Row:
              - On Desktop (lg+): Aligned cleanly to the right of Pak Ridwan across the bottom of the Hero
              - On Mobile (< lg): Comfortable 2x2 responsive button grid */}
          <div className="hero-title-zoom-in pt-3 lg:pt-2 lg:pl-[26%] xl:pl-[25%]">
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3">
              <Link
                href="/tentang-kami"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#38BDF8] to-[#0EA5E9] px-3.5 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-bold text-[#041133] hover:brightness-110 transition-all shadow-[0_8px_24px_rgba(14,165,233,0.35)]"
              >
                <Compass className="h-4 w-4 shrink-0" />
                <span className="truncate">Jelajahi Organisasi</span>
              </Link>
              <Link
                href="/program"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-[#0C2154]/80 px-3.5 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold text-white hover:bg-[#143073] transition-all backdrop-blur-md"
              >
                <Layers className="h-4 w-4 shrink-0 text-slate-200" />
                <span className="truncate">Lihat Program</span>
              </Link>
              <Link
                href="/aspirasi"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] border border-white/15 px-3.5 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold text-white hover:brightness-110 transition-all shadow-[0_8px_20px_rgba(29,78,216,0.35)]"
              >
                <MessageSquarePlus className="h-4 w-4 shrink-0 text-[#38BDF8]" />
                <span className="truncate">Aspirasi Digital</span>
              </Link>
              <Link
                href="/anggota/daftar"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#38BDF8]/35 bg-[#061844]/85 px-3.5 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold text-[#38BDF8] hover:bg-[#0D2A6B] hover:text-white transition-all backdrop-blur-md"
              >
                <UserPlus className="h-4 w-4 shrink-0" />
                <span className="truncate">Daftar Anggota</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
