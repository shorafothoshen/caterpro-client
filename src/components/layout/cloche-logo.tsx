"use client";
import Link from "next/link";
import { cn } from "@/lib/utils";
export function ClocheLogo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="CaterPro home">
      <svg viewBox="0 0 48 32" className="h-8 w-11 shrink-0" fill="none" aria-hidden="true">
        <path d="M6 26a18 15 0 0 1 36 0" stroke={light ? "#E9A13B" : "#6B1F2A"} strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="24" cy="8" r="2.4" fill="#E9A13B" />
        <path d="M3 29h42" stroke="#E9A13B" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      {!compact && (
        <span className={cn("font-heading text-[26px] font-semibold leading-none", light ? "text-ivory" : "text-burgundy")}>CaterPro</span>
      )}
    </Link>
  );
}
