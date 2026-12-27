"use client";

import * as React from "react";
import { ChevronDownIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/* shadcn/ui NativeSelect, themed for CaterPro. The native select element
   is kept on purpose: every call site uses value + onChange + <option>
   children (including form name/defaultValue), so the API and behavior
   stay exactly as before while the styling follows shadcn. */
function Select({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <div className="group relative" data-slot="native-select-wrapper">
      <select
        data-slot="native-select"
        className={cn(
          "w-full min-w-0 rounded-xl border border-border-warm bg-white px-4 py-2.5 text-sm text-charcoal shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-warm focus-visible:border-burgundy focus-visible:ring-2 focus-visible:ring-saffron/40 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 appearance-none pr-10",
          className,
        )}
        {...props}
      />
      <ChevronDownIcon
        className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-warm select-none"
        aria-hidden="true"
      />
    </div>
  );
}

export { Select };
