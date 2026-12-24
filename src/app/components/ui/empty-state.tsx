"use client";
import { type ReactNode } from "react";
import { Users } from "lucide-react";
export function EmptyState({ title, message, action }: { title: string; message: string; action?: ReactNode }) {
  return (
    <div className="rounded-3xl border border-dashed border-border-warm bg-white/70 px-6 py-14 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F7EAD7]"><Users className="h-6 w-6 text-burgundy" /></div>
      <h3 className="mt-4 font-heading text-2xl font-semibold text-charcoal">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-warm">{message}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
