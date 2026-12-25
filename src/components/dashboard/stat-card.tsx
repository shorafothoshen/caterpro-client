"use client";
import { type ReactNode } from "react";
export function StatCard({ label, value, hint, icon }: { label: string; value: string; hint?: string; icon: ReactNode }) {
  return (
    <div className="rounded-3xl border border-border-warm bg-white p-5 shadow-[0_10px_35px_rgba(69,19,28,0.05)]">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FBEED3] text-burgundy">{icon}</div>
      <p className="mt-4 text-sm font-medium text-muted-warm">{label}</p>
      <p className="mt-1 font-heading text-[28px] font-semibold leading-none text-charcoal">{value}</p>
      {hint ? <p className="mt-2 text-xs font-medium text-muted-warm">{hint}</p> : null}
    </div>
  );
}
