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
      className="relative overflow-hidden bg-gradient-to-r from-[#EAF2FF] via-[#F4F8FF] to-[#FFFFFF] text-[#071B4D] dark:from-[#041133] dark:via-[#051842] dark:to-[#041236] dark:text-white transition-colors duration-300"
    >
      {/* Subtle Mega-Mendung / Cloud Decorative Texture on Right Zone */}
      <svg
        aria-hidden="true"
        viewBox="0 0 420 520"
        className="pointer-events-none absolute right-0 top-0 h-full w-64 sm:w-80 lg:w-[440px] opacity-[0.09] dark:opacity-[0.11] text-[#0D6EFD] dark:text-[#38BDF8]"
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
        className="pointer-events-none absolute right-[-6%] top-[-18%] h-80 w-80 rounded-full bg-[#0D6EFD]/12 dark:bg-[#1D4ED8]/30 blur-3xl"
      />

      {/* DESKTOP & MOBILE UNIFIED HERO STAGE */}
      <div className="relative mx-auto max-w-[1440px] lg:min-h-[520px] xl:min-h-[570px] flex flex-col justify-between">
        {/* LEFT SCENIC PHOTOGRAPH LAYER */}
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

          {/* 4. Natural Merah Putih Flag Flutter */}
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

          {/* Feather Fade into Right Column (Adapts Light/Dark cleanly) */}
          <div className="hidden lg:block pointer-events-none absolute inset-y-0 right-0 w-[36%] bg-gradient-to-l from-[#F4F8FF] via-[#F4F8FF]/85 to-transparent dark:from-[#04153B] dark:via-[#04153B]/80 dark:to-transparent" />

          {/* Clean Bottom Gradient Scrim over Baked Mockup Buttons */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[23%] bg-gradient-to-t from-[#F0F6FF] via-[#F0F6FF]/95 to-transparent dark:from-[#041436] dark:via-[#041436]/92 dark:to-transparent lg:left-[44%]" />
        </div>

        {/* FOREGROUND CONTENT OVERLAY */}
        <div className="relative z-10 flex flex-1 flex-col justify-end px-4 sm:px-8 lg:px-12 pb-12 sm:pb-14 pt-2 lg:pt-10">
          {/* Center-Right Hero Headline Block */}
          <div className="lg:ml-auto lg:w-[49%] xl:w-[47%] lg:my-auto py-3 lg:py-6">
            <div className="hero-title-zoom-in space-y-3">
              <h1 className="font-heading font-extrabold uppercase tracking-tight leading-[1.03]">
                <span className="block text-3xl sm:text-4xl lg:text-[44px] xl:text-[50px] text-[#071B4D] dark:text-[#EAB308] dark:drop-shadow-[0_4px_18px_rgba(0,0,0,0.45)]">
                  AKSI SOSIAL
                </span>
                <span className="block text-3xl sm:text-4xl lg:text-[42px] xl:text-[48px] text-[#B45309] dark:text-[#FACC15] dark:drop-shadow-[0_4px_18px_rgba(0,0,0,0.45)]">
                  KARANG TARUNA
                </span>
                <span className="mt-1 block text-xl sm:text-2xl lg:text-[26px] xl:text-[30px] text-[#0D6EFD] dark:text-[#38BDF8] tracking-wide">
                  {shortRegion}
                </span>
              </h1>

              <p className="font-heading italic text-base sm:text-lg lg:text-[19px] font-semibold text-[#071B4D]/90 dark:text-slate-100">
                “Berbagi untuk Negeri, Bersama Karang Taruna”
              </p>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-200/95 leading-relaxed max-w-xl">
                {description?.split("\n")[0] ??
                  "Wadah pengembangan generasi muda yang berorientasi pada penguatan kapasitas kepemudaan, pemberdayaan sosial, pengembangan potensi lokal, serta peningkatan partisipasi masyarakat."}
              </p>
            </div>
          </div>

          {/* Bottom Action Buttons Row */}
          <div className="hero-title-zoom-in pt-3 lg:pt-4 lg:pl-[26%] xl:pl-[25%]">
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3">
              <Link
                href="/tentang-kami"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0D6EFD] to-[#0284C7] dark:from-[#38BDF8] dark:to-[#0EA5E9] px-3.5 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-bold text-white dark:text-[#041133] hover:brightness-110 transition-all shadow-[0_8px_24px_rgba(13,110,253,0.28)] dark:shadow-[0_8px_24px_rgba(14,165,233,0.35)]"
              >
                <Compass className="h-4 w-4 shrink-0" />
                <span className="truncate">Jelajahi Organisasi</span>
              </Link>
              <Link
                href="/program"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#071B4D]/20 dark:border-white/25 bg-white/90 dark:bg-[#0C2154]/80 px-3.5 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold text-[#071B4D] dark:text-white hover:bg-slate-50 dark:hover:bg-[#143073] transition-all backdrop-blur-md shadow-sm"
              >
                <Layers className="h-4 w-4 shrink-0 text-[#0D6EFD] dark:text-slate-200" />
                <span className="truncate">Lihat Program</span>
              </Link>
              <Link
                href="/aspirasi"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#071B4D] to-[#1D4ED8] dark:from-[#2563EB] dark:to-[#1D4ED8] border border-white/15 px-3.5 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold text-white hover:brightness-110 transition-all shadow-[0_8px_20px_rgba(7,27,77,0.25)] dark:shadow-[0_8px_20px_rgba(29,78,216,0.35)]"
              >
                <MessageSquarePlus className="h-4 w-4 shrink-0 text-[#38BDF8]" />
                <span className="truncate">Aspirasi Digital</span>
              </Link>
              <Link
                href="/anggota/daftar"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#0D6EFD]/35 dark:border-[#38BDF8]/35 bg-[#EFF6FF]/95 dark:bg-[#061844]/85 px-3.5 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold text-[#0D6EFD] dark:text-[#38BDF8] hover:bg-[#DBEAFE] dark:hover:bg-[#0D2A6B] dark:hover:text-white transition-all backdrop-blur-md"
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
