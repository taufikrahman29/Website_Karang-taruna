import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "navy" | "sky" | "gold" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    const skyBtn =
      "bg-[#38BDF8] text-[#071B4D] font-semibold hover:bg-[#7DD3FC] shadow-sm focus-visible:ring-[#38BDF8]";

    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "bg-[#1D4ED8] text-white hover:bg-[#1E40AF] shadow-sm focus-visible:ring-[#1D4ED8]",
      navy:
        "bg-[#071B4D] text-white hover:bg-[#0C276B] shadow-sm focus-visible:ring-[#071B4D]",
      sky: skyBtn,
      gold: skyBtn,
      outline:
        "border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-sky-50 dark:hover:bg-slate-800",
      ghost:
        "text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-slate-800",
      danger:
        "bg-red-600 text-white hover:bg-red-700 shadow-sm focus-visible:ring-red-600",
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "h-8 px-3 text-xs rounded-lg",
      md: "h-10 px-4 text-sm rounded-xl",
      lg: "h-12 px-6 text-base rounded-xl",
      icon: "h-9 w-9 rounded-lg",
    };

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
