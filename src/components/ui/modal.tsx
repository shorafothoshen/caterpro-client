"use client";
import type { ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

/* shadcn-style primitives, themed for CaterPro */
export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-maroon-dark/60 p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true">
      <div className={cn("max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-ivory p-6 shadow-2xl sm:rounded-3xl", wide ? "max-w-2xl" : "max-w-lg")}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <h3 className="font-heading text-2xl font-semibold text-burgundy">{title}</h3>
          <button aria-label="Close" onClick={onClose} className="rounded-full p-1.5 text-muted-warm hover:bg-[#F7EAD7]"><X className="h-5 w-5" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
