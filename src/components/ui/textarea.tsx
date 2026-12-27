"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

/* shadcn/ui Textarea, themed for CaterPro (warm border, saffron focus ring). */
function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn("w-full min-w-0 rounded-xl border border-border-warm bg-white px-4 py-2.5 text-sm text-charcoal shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-warm focus-visible:border-burgundy focus-visible:ring-2 focus-visible:ring-saffron/40 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 flex field-sizing-content min-h-16", className)}
      {...props}
    />
  );
}

export { Textarea };
