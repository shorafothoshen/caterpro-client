"use server";
import { publicFetch } from "@/lib/core/helpers";
import { normalizePackage } from "@/lib/api/normalize";
import type { AssistantMessage } from "@/lib/types/ai";
import type { CateringPackage } from "@/lib/types/packages";

const BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/$/, "");

// ai related apis

/** POST /ai/chat - Gemini assistant on real packages. Returns null when
 * the server cannot answer, so the chat falls back to the local answer. */
export const askAssistant = async (message: string): Promise<AssistantMessage | null> => {
  const result = await publicFetch<Record<string, unknown>>(`${BASE_URL}/ai/chat`, {
    method: "POST",
    body: JSON.stringify({ message }),
  });
  if (result.kind !== "ok" || !result.data?.reply) return null;
  const data = result.data;
  const pkgs = Array.isArray(data.packages)
    ? (data.packages
        .map((p: Record<string, unknown>) => normalizePackage(p))
        .filter(Boolean) as CateringPackage[])
    : undefined;
  return {
    role: "assistant",
    text: String(data.reply),
    packages: pkgs?.length ? pkgs : undefined,
    guests: typeof data.guests === "number" ? data.guests : undefined,
  };
};
