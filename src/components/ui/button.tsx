"use client";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/* shadcn-style primitives, themed for CaterPro */
export function Button({ className, variant = "primary", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "outline" | "saffron" | "ghost" | "danger" }) {
  const styles = {
    primary: "bg-burgundy text-ivory hover:bg-maroon-dark",
    outline: "border border-burgundy/40 bg-white text-burgundy hover:bg-burgundy hover:text-ivory",
    saffron: "bg-saffron text-maroon-dark hover:bg-[#d98f27]",
    ghost: "text-charcoal hover:bg-[#F7EAD7]",
    danger: "bg-red-700 text-white hover:bg-red-800",
  }[variant];
  return <button {...props} className={cn("inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60", styles, className)} />;
}
