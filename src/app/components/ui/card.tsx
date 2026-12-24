"use client";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/* shadcn-style primitives, themed for CaterPro */
export const Card = ({ className, children }: { className?: string; children: ReactNode }) => (
  <div className={cn("rounded-3xl border border-border-warm bg-white shadow-[0_10px_35px_rgba(69,19,28,0.06)]", className)}>{children}</div>
);
