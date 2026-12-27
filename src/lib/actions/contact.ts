"use server";
import { NETWORK_ERROR, publicFetch } from "@/lib/core/helpers";
import type { MutationResult } from "@/lib/types/api";
import type { ContactPayload } from "@/lib/types/home";
import { demoMode } from "@/lib/utils";

const BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/$/, "");

// contact related actions

/** POST /contact - public. Success only when the server saved it. */
export const sendContactMessage = async (
  payload: ContactPayload
): Promise<MutationResult<{ id: string }>> => {
  const result = await publicFetch<{ id: string }>(`${BASE_URL}/contact`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (result.kind === "ok") return { ok: true, demo: false, data: result.data };
  if (result.kind === "http-error") return { ok: false, demo: false, error: result.message };
  if (demoMode()) return { ok: true, demo: true, data: null };
  return { ok: false, demo: false, error: NETWORK_ERROR };
};
