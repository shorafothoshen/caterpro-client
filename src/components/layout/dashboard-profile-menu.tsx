"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

type DashboardProfileMenuProps = {
  name: string;
  email: string;
  image: string;
};

export function DashboardProfileMenu({ name, email, image }: DashboardProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={menuRef} className="relative shrink-0">
      <button
        type="button"
        aria-label="View profile info"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-1.5 rounded-full border border-transparent p-0.5 transition hover:border-burgundy/40"
      >
        {image ? (
          <Image src={image} alt={name} width={44} height={44} unoptimized className="h-11 w-11 shrink-0 rounded-full object-cover" />
        ) : (
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-burgundy font-heading text-lg font-semibold text-ivory">{name.charAt(0)}</span>
        )}
        <ChevronDown className="hidden h-4 w-4 text-muted-warm sm:block" />
      </button>
      {open && (
        <div role="dialog" aria-label="Profile info" className="absolute right-0 top-full z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-border-warm bg-ivory shadow-xl">
          <div className="flex items-center gap-3 px-4 py-3.5">
            {image ? (
              <Image src={image} alt={name} width={48} height={48} unoptimized className="h-12 w-12 shrink-0 rounded-full object-cover" />
            ) : (
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-burgundy font-heading text-xl font-semibold text-ivory">{name.charAt(0)}</span>
            )}
            <div className="min-w-0">
              <p className="truncate text-[15px] font-semibold text-charcoal">{name}</p>
              <p className="break-all text-xs leading-5 text-muted-warm">{email}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
