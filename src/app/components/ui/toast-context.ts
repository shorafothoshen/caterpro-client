"use client";
import { createContext } from "react";

export type Toast = { id: number; title: string; description?: string; variant: "success" | "error" };
export const ToastContext = createContext<{ toast: (t: Omit<Toast, "id">) => void }>({ toast: () => {} });
