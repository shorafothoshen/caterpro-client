"use server";
import { getApiBaseUrl } from "@/lib/core/api-url";
import { NETWORK_ERROR, publicFetch } from "@/lib/core/helpers";
import type { LoadResult } from "@/lib/types/api";
import type { HomeStats, Testimonial } from "@/lib/types/home";

const BASE_URL = getApiBaseUrl();

// home related apis

/** GET /home/stats - public platform numbers. */
export const loadHomeStats = async (): Promise<LoadResult<HomeStats>> => {
  const result = await publicFetch<Record<string, unknown>>(`${BASE_URL}/home/stats`);
  if (result.kind === "ok") {
    const raw = result.data ?? {};
    const num = (value: unknown) => Number(value ?? 0) || 0;
    return {
      ok: true,
      data: {
        totalPackages: num(raw.totalPackages),
        averageRating: num(raw.averageRating),
        completedEvents: num(raw.completedEvents),
        totalCustomers: num(raw.totalCustomers),
        totalManagers: num(raw.totalManagers),
        totalCategories: num(raw.totalCategories),
      },
    };
  }
  if (result.kind === "http-error") return { ok: false, error: result.message };
  return { ok: false, error: NETWORK_ERROR };
};

/** GET /home/testimonials - top rated real reviews. */
export const loadTestimonials = async (): Promise<LoadResult<Testimonial[]>> => {
  const result = await publicFetch<unknown>(`${BASE_URL}/home/testimonials?limit=6`);
  if (result.kind === "ok") {
    return {
      ok: true,
      data: Array.isArray(result.data)
        ? (result.data as Record<string, unknown>[])
            .map((row) => ({
              name: String(row.customerName ?? "CaterPro customer"),
              event: "Verified CaterPro booking",
              rating: Math.min(5, Math.max(1, Number(row.rating ?? 5) || 5)),
              text: String(row.comment ?? ""),
            }))
            .filter((item) => item.text)
        : [],
    };
  }
  if (result.kind === "http-error") return { ok: false, error: result.message };
  return { ok: false, error: NETWORK_ERROR };
};
