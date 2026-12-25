"use client";
import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/* shadcn-style primitives, themed for CaterPro */
const field = "w-full rounded-xl border border-border-warm bg-white px-4 py-2.5 text-sm text-charcoal outline-none placeholder:text-muted-warm focus:border-burgundy focus:ring-2 focus:ring-saffron/40";
export const Textarea = ({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea {...props} className={cn(field, className)} />;
