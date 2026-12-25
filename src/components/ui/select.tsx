"use client";
import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/* shadcn-style primitives, themed for CaterPro */
const field = "w-full rounded-xl border border-border-warm bg-white px-4 py-2.5 text-sm text-charcoal outline-none placeholder:text-muted-warm focus:border-burgundy focus:ring-2 focus:ring-saffron/40";
export const Select = ({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) => <select {...props} className={cn(field, className)}>{children}</select>;
