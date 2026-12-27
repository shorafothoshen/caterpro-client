"use server";
import { getApiBaseUrl } from "@/lib/core/api-url";
import { NETWORK_ERROR, publicFetch } from "@/lib/core/helpers";
import { normalizeCategory } from "@/lib/api/normalize";
import type { LoadResult } from "@/lib/types/api";
import type { Category } from "@/lib/types/packages";

const BASE_URL = getApiBaseUrl();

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
  if (result.kind === "http-error") return { ok: false, error: result.message };
  return { ok: false, error: NETWORK_ERROR };
};

/** Category names for filter and form dropdowns, from the server
 * only. Empty when the server has no categories yet or cannot be
 * reached, so callers show a meaningful empty note. */
export const loadCategoryNames = async (): Promise<string[]> => {
  const result = await loadCategories();
  if (result.ok) {
    return result.data.map((cat) => cat.name).filter(Boolean);
  }
  return [];
};
