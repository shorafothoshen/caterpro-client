"use server";
import { getApiBaseUrl } from "@/lib/core/api-url";
import { NETWORK_ERROR, publicFetch } from "@/lib/core/helpers";
import type { MutationResult } from "@/lib/types/api";
import type { ContactPayload } from "@/lib/types/home";

const BASE_URL = getApiBaseUrl();

// contact related actions

/** POST /contact - public. Success only when the server saved it. */
export const sendContactMessage = async (
  payload: ContactPayload
): Promise<MutationResult<{ id: string }>> => {
  const result = await publicFetch<{ id: string }>(`${BASE_URL}/contact`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (result.kind === "ok") return { ok: true, data: result.data };
  if (result.kind === "http-error") return { ok: false, error: result.message };
  return { ok: false, error: NETWORK_ERROR };
};
