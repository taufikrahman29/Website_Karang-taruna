import React from "react";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumb({
  items,
  className,
}: {
  items: BreadcrumbItem[];
  className?: string;
}) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={cn("flex flex-wrap items-center gap-1.5 text-xs sm:text-sm", className)}
    >
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 hover:text-[#1D4ED8] transition-colors"
      >
        <Home className="h-3.5 w-3.5" />
        <span>Beranda</span>
      </Link>
      {items.map((item, idx) => (
        <React.Fragment key={idx}>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          {item.href ? (
            <Link
              href={item.href}
              className="text-slate-500 dark:text-slate-400 hover:text-[#1D4ED8] transition-colors"
            >
              {item.label}
            </Link>
          ) : (
            <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[240px]">
              {item.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}

