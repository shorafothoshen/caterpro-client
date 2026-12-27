"use server";
import { authedMutation } from "@/lib/core/helpers";
import { normalizeCategory } from "@/lib/api/normalize";
import type { Category, CategoryPayload } from "@/lib/types/packages";

const BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/$/, "");

// categories related actions

/** POST /categories (admin only). */
export const createCategory = async (payload: CategoryPayload) =>
  authedMutation<Category>(`${BASE_URL}/categories`, "POST", payload, (data) =>
    normalizeCategory(data as Record<string, unknown>)
  );

/** PATCH /categories/:id (admin only). */
export const updateCategory = async (id: string, payload: Partial<CategoryPayload>) =>
  authedMutation<Category>(
    `${BASE_URL}/categories/${encodeURIComponent(id)}`,
    "PATCH",
    payload,
    (data) => normalizeCategory(data as Record<string, unknown>)
  );

/** DELETE /categories/:id (admin only; 409 while packages use it). */
export const deleteCategory = async (id: string) =>
  authedMutation<{ id: string }>(`${BASE_URL}/categories/${encodeURIComponent(id)}`, "DELETE");
