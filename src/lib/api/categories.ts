"use server";
import { NETWORK_ERROR, publicFetch } from "@/lib/core/helpers";
import { normalizeCategory } from "@/lib/api/normalize";
import type { LoadResult } from "@/lib/types/api";
import type { Category } from "@/lib/types/packages";
import { demoMode } from "@/lib/utils";

const BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/$/, "");

// categories related apis

/** GET /categories - public, packageCount from the server aggregation. */
export const loadCategories = async (): Promise<LoadResult<Category[]>> => {
  const result = await publicFetch<unknown>(`${BASE_URL}/categories`);
  if (result.kind === "ok") {
    return {
      ok: true,
      data: Array.isArray(result.data)
        ? result.data
            .map((item) => normalizeCategory(item as Record<string, unknown>))
            .filter((cat): cat is Category => cat !== null)
        : [],
    };
  }
  if (result.kind === "http-error") return { ok: false, error: result.message, fallback: false };
  return { ok: false, error: NETWORK_ERROR, fallback: true };
};

/** Category names for filter and form dropdowns. Falls back to the
 * built-in list in demo mode, on error, or when the server has no
 * categories yet, so the UI never breaks. */
export const loadCategoryNames = async (fallback: readonly string[]): Promise<string[]> => {
  if (demoMode()) return [...fallback];
  const result = await loadCategories();
  if (result.ok && result.data.length) {
    return result.data.map((cat) => cat.name).filter(Boolean);
  }
  return [...fallback];
};
