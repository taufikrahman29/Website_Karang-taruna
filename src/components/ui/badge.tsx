import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "navy" | "blue" | "sky" | "gold" | "green" | "red" | "slate" | "amber";
}

export function Badge({ className, variant = "blue", ...props }: BadgeProps) {
  const skyStyle =
    "bg-[#38BDF8]/15 text-[#0369A1] dark:text-[#38BDF8] border border-[#38BDF8]/35";

  const styles: Record<NonNullable<BadgeProps["variant"]>, string> = {
    navy: "bg-[#071B4D] text-white",
    blue: "bg-[#1D4ED8]/10 text-[#1D4ED8] dark:bg-[#2563EB]/25 dark:text-sky-300 border border-[#1D4ED8]/20",
    sky: skyStyle,
    gold: skyStyle,
    green: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20",
    red: "bg-red-500/10 text-red-700 dark:text-red-300 border border-red-500/20",
    amber: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-400/30",
    slate: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide",
        styles[variant],
        className
      )}
      {...props}
    />
  );
}
