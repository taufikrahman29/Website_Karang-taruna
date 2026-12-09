"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock, ShieldCheck, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";

export function LoginClient({
  logoUrl = "/images/logo-karang-taruna.png",
  orgName = "Karang Taruna Kecamatan Cikancung",
}: {
  logoUrl?: string | null;
  orgName?: string;
}) {
  const { notify } = useToast();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg =
          data?.error ||
          "Username/email atau kata sandi salah, atau server belum siap.";
        setErrorMessage(msg);
        notify({ type: "error", title: "Login Gagal", description: msg });
        return;
      }
      notify({
        type: "success",
        title: "Login Berhasil",
        description: `Selamat datang, ${data?.user?.name || "Admin"}`,
      });
      window.location.assign("/admin");
    } catch {
      const msg = "Tidak dapat terhubung ke server.";
      setErrorMessage(msg);
      notify({ type: "error", title: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#071B4D] via-[#1D4ED8] to-[#0EA5E9] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-5">
        <div className="text-center text-white space-y-2">
          <img
            src={logoUrl || "/images/logo-karang-taruna.png"}
            alt="Logo Karang Taruna"
            className="h-20 w-20 object-contain mx-auto drop-shadow-lg"
          />
          <h1 className="font-heading text-2xl font-extrabold">
            Portal Administrasi Organisasi
          </h1>
          <p className="text-xs text-slate-200">{orgName}</p>
        </div>

        <Card className="shadow-2xl border-white/15">
          <CardContent className="p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#071B4D] dark:text-white">
              <ShieldCheck className="h-5 w-5 text-[#1D4ED8]" />
              <span>Masuk ke Dashboard Pengurus</span>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-xs font-semibold block mb-1">
                  Username atau Email
                </label>
                <div className="relative">
                  <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <Input
                    required
                    type="text"
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Masukkan username atau email"
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold block mb-1">Kata Sandi</label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <Input
                    required
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    aria-label={showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300 flex items-start gap-2"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <Button
                type="submit"
                variant="navy"
                size="lg"
                className="w-full"
                disabled={loading}
              >
                {loading ? "Memverifikasi..." : "Masuk Dashboard"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200 hover:text-[#38BDF8]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Portal Publik</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

