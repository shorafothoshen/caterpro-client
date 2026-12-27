import type { CateringPackage } from "@/lib/types/packages";

export type AssistantMessage = { role: "assistant" | "user"; text: string; packages?: CateringPackage[]; guests?: number };
