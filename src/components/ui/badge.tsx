"use client";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/* shadcn-style primitives, themed for CaterPro */
export const Badge = ({ className, children }: { className?: string; children: ReactNode }) => (
  <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold", className)}>{children}</span>
);
