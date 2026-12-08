import React from "react";
import { Breadcrumb, type BreadcrumbItem } from "@/components/ui/breadcrumb";

interface PageHeaderProps {
  badge?: string;
  title: string;
  description?: string;
  breadcrumbs: BreadcrumbItem[];
  action?: React.ReactNode;
}

export function PageHeader({
  badge,
  title,
  description,
  breadcrumbs,
  action,
}: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#071B4D] via-[#1D4ED8] to-[#0EA5E9] text-white border-b border-white/10">
      <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#38BDF8_1px,transparent_1px)] [background-size:22px_22px]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <Breadcrumb
          items={breadcrumbs}
          className="mb-5 [&_a]:text-slate-300 [&_a:hover]:text-[#38BDF8] [&_span]:text-white [&_svg]:text-slate-400"
        />
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            {badge && (
              <span className="inline-flex items-center gap-2 rounded-full bg-[#38BDF8]/15 border border-[#38BDF8]/40 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#38BDF8]">
                {badge}
              </span>
            )}
            <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
              {title}
            </h1>
            {description && (
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                {description}
              </p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      </div>
    </section>
  );
}

