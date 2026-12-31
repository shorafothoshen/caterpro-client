import { revalidateTag } from "next/cache";
import { authFetch, getSession, protectedMutation } from "@/lib/core/server";
import type { LoadResult, MutationResult } from "@/lib/types/api";

// Shared result handling for lib/api and lib/actions. All data comes
// from the CaterPro server; errors are shown honestly, never replaced
// with placeholder data. (401/403 redirect in core/server.)

export const NETWORK_ERROR =
  "Could not reach the server. Please check that the backend is running and try again.";
export const NO_TOKEN_ERROR = "Please log in to see this page.";

export function serverMessage(json: unknown, status: number): string {
  const body = (json ?? {}) as Record<string, unknown>;
  const sources = body.errorSources;
  if (Array.isArray(sources) && sources.length) {
    const first = sources[0] as Record<string, unknown>;
    if (typeof first?.message === "string" && first.message) return first.message;
  }
  if (typeof body.message === "string" && body.message) return body.message;
  if (typeof body.error === "string" && body.error) return body.error;
  if (status === 401) return "Your session has expired. Please log in again.";
  if (status === 403) return "You are not allowed to do this with your account.";
  return `The server returned an error (${status}). Please try again.`;
}

type FetchResult<T> =
  | { kind: "ok"; data: T; meta?: { page: number; limit: number; total: number; totalPages: number } }
  | { kind: "http-error"; status: number; message: string }
  | { kind: "network-error" }
  | { kind: "no-session" };

async function readResult<T>(res: Response): Promise<FetchResult<T>> {
  const json = await res.json().catch(() => null);
  if (!res.ok) return { kind: "http-error", status: res.status, message: serverMessage(json, res.status) };
  return { kind: "ok", data: (json?.data ?? json) as T, meta: json?.meta };
}

/** Public GET/POST, plain fetch like HireLoop getJobs, with timeout. */
export async function publicFetch<T>(api: string, init: RequestInit = {}): Promise<FetchResult<T>> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    const isGet = !init.method || init.method === "GET";
    const res = await fetch(api, {
      ...init,
      signal: controller.signal,
      // Public GET data (packages, categories, home) is cached for
      // 5 minutes so repeat visits do not wait on a cold server and
      // MongoDB every time. Any mutation clears the tag at once
      // (see actions), so new data still shows immediately.
      ...(isGet
        ? { next: { revalidate: 300, tags: ["caterpro-public"] } }
        : { cache: "no-store" as const }),
      headers: { "Content-Type": "application/json", ...(init.headers ?? {}) },
    });
    clearTimeout(timer);
    return readResult<T>(res);
  } catch {
    return { kind: "network-error" };
  }
}

async function authedFetch<T>(api: string): Promise<FetchResult<T>> {
  // Check the session first so logged-out pages get an honest
  // "please log in" result instead of the /unauthorized redirect.
  const session = await getSession();
  if (!session) return { kind: "no-session" };
  try {
    return readResult<T>(await authFetch(api));
  } catch (error) {
    // redirect() throws a special error - let it through.
    if (error && typeof error === "object" && "digest" in error) throw error;
    return { kind: "network-error" };
  }
}

export function toLoadResult<T>(
  result: FetchResult<unknown>,
  normalize: (data: unknown) => T
): LoadResult<T> {
  if (result.kind === "ok") return { ok: true, data: normalize(result.data) };
  if (result.kind === "http-error") return { ok: false, error: result.message };
  if (result.kind === "no-session") return { ok: false, error: NO_TOKEN_ERROR };
  return { ok: false, error: NETWORK_ERROR };
}

export async function authedLoad<T>(
  api: string,
  normalize: (data: unknown) => T
): Promise<LoadResult<T>> {
  return toLoadResult(await authedFetch<unknown>(api), normalize);
}

export async function authedMutation<T>(
  api: string,
  method: string,
  data?: unknown,
  normalize?: (data: unknown) => T | null
): Promise<MutationResult<T>> {
  const session = await getSession();
  if (!session) return { ok: false, error: NO_TOKEN_ERROR };
  let result: FetchResult<unknown>;
  try {
    result = await readResult<unknown>(await protectedMutation(api, method, data));
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    result = { kind: "network-error" };
  }
  if (result.kind === "ok") {
    // Fresh public data after any change (package, category, booking).
    try { revalidateTag("caterpro-public", "max"); } catch { /* outside request scope */ }
    return { ok: true, data: normalize ? normalize(result.data) : (result.data as T) };
  }
  if (result.kind === "http-error") return { ok: false, error: result.message };
  return { ok: false, error: NETWORK_ERROR };
}
