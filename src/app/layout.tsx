import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toast";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["500", "600", "700", "800"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Portal Digital Karang Taruna Kecamatan Cikancung",
    template: "%s | Karang Taruna Kecamatan Cikancung",
  },
  description:
    "Portal Informasi Publik, Sistem Manajemen Organisasi, dan Jaringan Pemuda Resmi Karang Taruna Kecamatan Cikancung. PEMUDA BERGERAK. MASYARAKAT BERDAYA.",
  keywords: [
    "Karang Taruna Kecamatan Cikancung",
    "Karang Taruna Desa Cikancung",
    "Pemuda Cikancung",
    "Organisasi Sosial Kepemudaan",
    "Kabupaten Bandung",
  ],
  icons: {
    icon: [
      { url: "/favicon.ico?v=kt26", sizes: "any" },
      { url: "/images/logo-karang-taruna.png?v=kt26", type: "image/png" },
    ],
    shortcut: "/favicon.ico?v=kt26",
    apple: "/apple-icon.png",
  },
  openGraph: {
    title: "Portal Digital Karang Taruna Kecamatan Cikancung",
    description: "PEMUDA BERGERAK. MASYARAKAT BERDAYA. Kolaborasi • Kepedulian • Pengabdian • Pemberdayaan.",
    type: "website",
    locale: "id_ID",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${jakarta.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F5F7FB] dark:bg-[#060D1F] text-slate-900 dark:text-slate-100 transition-colors duration-300">
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('kt_theme');var d=t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);}catch(e){}})();`,
          }}
        />
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
