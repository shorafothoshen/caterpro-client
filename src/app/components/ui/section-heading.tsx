"use client";
import { type ReactNode } from "react";
import { cn } from "@/lib/utils";
export function SectionHeading({ title, description, align = "center", light = false }: { title: ReactNode; description?: string; align?: "left" | "center"; light?: boolean }) {
  return (
    <div className={align === "center" ? "text-center" : "text-left"}>
      <h2 className={cn("font-heading text-3xl font-semibold md:text-[40px] md:leading-tight", light ? "text-ivory" : "text-charcoal")}>{title}</h2>
      {description ? <p className={cn("mt-3 max-w-2xl text-[15px] leading-6", align === "center" && "mx-auto", light ? "text-ivory/75" : "text-muted-warm")}>{description}</p> : null}
    </div>
  );
}
