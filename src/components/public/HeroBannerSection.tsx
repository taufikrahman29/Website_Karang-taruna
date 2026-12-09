"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, Compass, Layers, MessageSquarePlus, UserPlus } from "lucide-react";

interface HeroBannerSectionProps {
  slogan?: string | null;
  description?: string | null;
  motto?: string | null;
  tagline?: string | null;
}

export function HeroBannerSection({
  description,
  motto,
  tagline,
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
      const y = Math.min(Math.max(window.scrollY, 0), 650);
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

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-gradient-to-b from-[#040B1F] via-[#071B4D] to-[#0B2569] text-white"
    >
      {/* Full-Preservation Panoramic Animated Banner Stage (1024x426 ratio keeps faces, logo & title 100% uncropped) */}
      <div className="relative mx-auto w-full max-w-[1600px] overflow-hidden">
        <div
          className="relative w-full aspect-[1024/426] overflow-hidden bg-[#071B4D] hero-banner-reveal"
          style={{
            transform: "translate3d(0, calc(var(--hero-scroll, 0px) * 0.14), 0) scale(1.025)",
            willChange: "transform",
          }}
        >
          {/* Original Untouched Hero Banner Image */}
          <img
            src="/images/hero-aksi-sosial.jpg"
            alt="Aksi Sosial Karang Taruna Kecamatan Cikancung — Berbagi untuk Negeri"
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover object-center select-none"
          />

          {/* Layer 1: Smooth Sky Drifting Clouds */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[32%] overflow-hidden"
            style={{
              transform: "translate3d(0, calc(var(--hero-scroll, 0px) * 0.08), 0)",
            }}
          >
            <div
              className="hero-cloud-1 absolute left-[4%] top-[3%] h-[70%] w-[42%] rounded-full opacity-35 blur-2xl mix-blend-screen"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(255,255,255,0.65) 0%, rgba(224,242,254,0.22) 55%, transparent 78%)",
              }}
            />
            <div
              className="hero-cloud-2 absolute right-[6%] top-[2%] h-[68%] w-[46%] rounded-full opacity-30 blur-2xl mix-blend-screen"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(255,255,255,0.58) 0%, rgba(186,230,253,0.2) 55%, transparent 78%)",
              }}
            />
          </div>

          {/* Layer 2: Slow Mountain Mist Drifting Behind Mountain Peak (right-rear zone) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[52%] top-[5%] h-[28%] w-[40%] overflow-hidden"
          >
            <div
              className="hero-mountain-mist h-full w-full rounded-full blur-xl mix-blend-screen"
              style={{
                background:
                  "radial-gradient(ellipse at 50% 60%, rgba(255,255,255,0.52) 0%, rgba(224,242,254,0.2) 48%, transparent 75%)",
              }}
            />
          </div>

          {/* Layer 3: Gentle Moving Sunlight Rays */}
          <div
            aria-hidden="true"
            className="hero-sun-rays pointer-events-none absolute -top-[18%] right-[8%] h-[78%] w-[55%] mix-blend-screen"
            style={{
              background:
                "conic-gradient(from 205deg at 72% 18%, transparent 0deg, rgba(255,244,205,0.34) 16deg, transparent 34deg, rgba(255,235,175,0.24) 52deg, transparent 74deg)",
              filter: "blur(10px)",
            }}
          />

          {/* Layer 4: Natural Merah Putih Flag Flutter & Fabric Wind Sheen */}
          <div
            aria-hidden="true"
            className="hero-flag-wave pointer-events-none absolute left-[20.3%] top-[4.8%] h-[16.5%] w-[5.7%] overflow-hidden rounded-xs"
          >
            <div
              className="hero-flag-sheen h-full w-[180%]"
              style={{
                background:
                  "linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.45) 45%, rgba(15,23,42,0.12) 60%, transparent 82%)",
                mixBlendMode: "overlay",
              }}
            />
          </div>

          {/* Subtle wind sheen across top Merah-Putih ribbons flanking emblem */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[29.2%] top-[5%] h-[8.5%] w-[6.5%] overflow-hidden"
          >
            <div
              className="hero-flag-sheen h-full w-[160%]"
              style={{
                background:
                  "linear-gradient(100deg, transparent 25%, rgba(255,255,255,0.35) 50%, transparent 75%)",
                mixBlendMode: "overlay",
              }}
            />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[42.8%] top-[5%] h-[8.5%] w-[6.5%] overflow-hidden"
          >
            <div
              className="hero-flag-sheen h-full w-[160%]"
              style={{
                background:
                  "linear-gradient(100deg, transparent 25%, rgba(255,255,255,0.35) 50%, transparent 75%)",
                mixBlendMode: "overlay",
                animationDelay: "0.7s",
              }}
            />
          </div>

          {/* Layer 5: Soft Glowing Halo on Top Karang Taruna Logo (x=39.2%, y=8.7%) */}
          <div
            aria-hidden="true"
            className="hero-logo-glow pointer-events-none absolute left-[39.2%] top-[8.7%] h-[20%] w-[11%] rounded-full mix-blend-screen"
            style={{
              background:
                "radial-gradient(circle, rgba(255,232,140,0.68) 0%, rgba(56,189,248,0.32) 45%, transparent 72%)",
            }}
          />

          {/* Layer 6: Subtle Warm Living Ambience on Lower Social Activity Zone (non-crowded) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[36%] bg-gradient-to-t from-[#040B1F]/70 via-[#040B1F]/15 to-transparent"
          />
        </div>
      </div>

      {/* Hero Title Reveal & Action Bar with Rich Layered Background */}
      <div className="relative z-10 overflow-hidden border-t border-white/10 bg-[#051238]">
        {/* Atmospheric Banner Continuation Background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <img
            src="/images/hero-aksi-sosial.jpg"
            alt=""
            className="h-full w-full object-cover object-bottom opacity-30 blur-[6px] scale-110 select-none"
            style={{
              transform: "translate3d(0, calc(var(--hero-scroll, 0px) * -0.06), 0) scale(1.1)",
              willChange: "transform",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#040B1F]/90 via-[#071B4D]/82 to-[#0E3A8A]/82" />
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#FFFFFF_1px,transparent_1px)] [background-size:22px_22px]" />
          <div className="absolute -left-20 -top-24 h-72 w-72 rounded-full bg-[#38BDF8]/20 blur-3xl" />
          <div className="absolute right-[-6%] bottom-[-25%] h-80 w-80 rounded-full bg-[#1D4ED8]/35 blur-3xl" />
          <div className="hero-sun-rays absolute inset-y-0 right-[15%] w-[40%] bg-[radial-gradient(ellipse_at_center,rgba(255,232,140,0.16)_0%,transparent_70%)] mix-blend-screen" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-7 pb-14 sm:pt-9 sm:pb-16">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 rounded-3xl border border-white/10 bg-white/[0.04] p-5 sm:p-7 backdrop-blur-md shadow-[0_20px_50px_rgba(2,6,23,0.45)]">
            <div className="hero-title-zoom-in space-y-2.5 max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/30 bg-white/[0.06] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#38BDF8]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8] shadow-[0_0_8px_#38BDF8]" />
                <span>Portal Resmi • Kecamatan Cikancung</span>
              </div>
              <h1 className="font-heading text-xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight">
                AKSI SOSIAL KARANG TARUNA{" "}
                <span className="text-[#38BDF8]">KECAMATAN CIKANCUNG</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-2xl">
                {description?.split("\n")[0] ??
                  "Berbagi untuk Negeri, Bersama Karang Taruna — wadah pengembangan generasi muda yang aktif dalam pengabdian sosial, kemanusiaan, dan pemberdayaan masyarakat."}
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-300">
                <span className="font-semibold text-[#38BDF8]">
                  Motto: {motto ?? "Muda Berkarya, Masyarakat Berdaya."}
                </span>
                <span className="hidden sm:inline">•</span>
                <span>{tagline ?? "Kolaborasi • Kepedulian • Pengabdian • Pemberdayaan"}</span>
              </div>
            </div>

            <div className="hero-title-zoom-in flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href="/tentang-kami"
                className="inline-flex items-center gap-2 rounded-xl bg-[#38BDF8] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#071B4D] hover:bg-[#7DD3FC] transition-all shadow-lg"
              >
                <Compass className="h-4 w-4" />
                <span>Jelajahi Organisasi</span>
              </Link>
              <Link
                href="/program"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-white/20 transition-all backdrop-blur-xs"
              >
                <Layers className="h-4 w-4" />
                <span>Lihat Program</span>
              </Link>
              <Link
                href="/aspirasi"
                className="inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] border border-white/15 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#2563EB] transition-all"
              >
                <MessageSquarePlus className="h-4 w-4 text-[#38BDF8]" />
                <span>Aspirasi Digital</span>
              </Link>
              <Link
                href="/anggota/daftar"
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-xs sm:text-sm font-semibold text-[#38BDF8] hover:text-sky-200 transition-colors"
              >
                <UserPlus className="h-4 w-4" />
                <span>Daftar Anggota</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

