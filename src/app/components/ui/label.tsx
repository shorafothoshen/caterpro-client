"use client";
import type { ReactNode } from "react";

/* shadcn-style primitives, themed for CaterPro */
export const Label = ({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) => <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-charcoal">{children}</label>;
