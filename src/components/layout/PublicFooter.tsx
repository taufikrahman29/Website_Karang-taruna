import React from "react";
import Link from "next/link";
import { Mail, MapPin, Phone, ArrowUpRight, Shield } from "lucide-react";
import { ALL_15_MENUS } from "@/lib/navigation";

interface PublicFooterProps {
  orgName?: string;
  logoUrl?: string | null;
  slogan?: string;
  motto?: string;
  officeAddress?: string;
  email?: string;
  phone?: string;
}

export function PublicFooter({
  orgName = "Karang Taruna Kecamatan Cikancung",
  logoUrl = "/images/logo-karang-taruna.png",
  slogan = "PEMUDA BERGERAK. MASYARAKAT BERDAYA.",
  motto = "Muda Berkarya, Masyarakat Berdaya.",
  officeAddress = "Sekretariat Karang Taruna Kecamatan Cikancung, Kab. Bandung, Jawa Barat",
  email = "sekretariat@karangtarunacikancung.or.id",
  phone = "Diatur melalui Pengaturan Admin",
}: PublicFooterProps) {
  return (
    <footer className="bg-[#071B4D] text-slate-200 border-t border-white/10 mt-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Identity */}
          <div className="lg:col-span-1 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={logoUrl || "/images/logo-karang-taruna.png"}
                alt="Emblem Karang Taruna"
                className="h-12 w-12 object-contain drop-shadow-sm"
              />
              <div>
                <h3 className="font-heading text-base font-extrabold text-white">
                  {orgName}
                </h3>
                <p className="text-xs font-semibold text-[#38BDF8]">
                  Organisasi Sosial Kepemudaan
                </p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-300">
              {slogan} — {motto}
            </p>
            <div className="pt-2 space-y-2 text-xs text-slate-300">
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-[#38BDF8] shrink-0 mt-0.5" />
                <span>{officeAddress}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#38BDF8] shrink-0" />
                <span>{email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#38BDF8] shrink-0" />
                <span>{phone}</span>
              </div>
            </div>
          </div>

          {/* Menu Bagian 1 */}
          <div>
            <h4 className="font-heading text-sm font-bold text-white uppercase tracking-wider mb-4">
              Informasi & Organisasi
            </h4>
            <ul className="space-y-2 text-sm">
              {ALL_15_MENUS.slice(0, 8).map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-300 hover:text-[#38BDF8] transition-colors inline-flex items-center gap-1"
                  >
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Menu Bagian 2 */}
          <div>
            <h4 className="font-heading text-sm font-bold text-white uppercase tracking-wider mb-4">
              Program & Layanan Publik
            </h4>
            <ul className="space-y-2 text-sm">
              {ALL_15_MENUS.slice(8).map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-300 hover:text-[#38BDF8] transition-colors inline-flex items-center gap-1"
                  >
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Ekosistem Digital */}
          <div className="space-y-4">
            <h4 className="font-heading text-sm font-bold text-white uppercase tracking-wider">
              Ekosistem Digital
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Terhubung dengan sistem manajemen keanggotaan digital, E-Reporting desa, dan portal transparansi organisasi.
            </p>
            <div className="flex flex-col gap-2.5">
              <Link
                href="/anggota/daftar"
                className="inline-flex items-center justify-between rounded-xl bg-[#38BDF8] px-4 py-2.5 text-xs font-bold text-[#071B4D] hover:bg-[#7DD3FC] transition-colors"
              >
                <span>Registrasi E-Membership</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-between rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10 transition-colors"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Shield className="h-3.5 w-3.5 text-[#38BDF8]" />
                  <span>Masuk Dashboard Pengurus</span>
                </span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} {orgName}. Seluruh hak cipta dilindungi.
          </p>
          <p className="text-slate-300 font-medium">
            Kolaborasi • Kepedulian • Pengabdian • Pemberdayaan
          </p>
        </div>
      </div>
    </footer>
  );
}

