"use server";
import { authedLoad, NETWORK_ERROR, publicFetch } from "@/lib/core/helpers";
import { normalizePackage, normalizePackageList } from "@/lib/api/normalize";
import { demoPackages } from "@/lib/demo-data";
import type { LoadResult } from "@/lib/types/api";
import type { CateringPackage, PackagesPage, PackagesQuery } from "@/lib/types/packages";
import { demoMode } from "@/lib/utils";

const BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/$/, "");

// packages related apis

export const loadPackages = async (): Promise<LoadResult<CateringPackage[]>> => {
  const result = await publicFetch<unknown>(`${BASE_URL}/packages?limit=100`);
  if (result.kind === "ok") return { ok: true, data: normalizePackageList(result.data) };
  if (result.kind === "http-error") return { ok: false, error: result.message, fallback: false };
  return { ok: false, error: NETWORK_ERROR, fallback: true };
};

export const fetchPackages = async (): Promise<CateringPackage[]> => {
  const result = await loadPackages();
  if (result.ok) return result.data;
  return result.fallback && demoMode() ? demoPackages : [];
};

/** GET /packages with backend search, filter, sort and pagination. */
export const fetchPackagesPage = async (query: PackagesQuery): Promise<PackagesPage | null> => {
  const params = new URLSearchParams();
  if (query.search?.trim()) params.set("search", query.search.trim());
  if (query.categories?.length) params.set("category", query.categories.join(","));
  if (query.maxPrice) params.set("maxPrice", String(query.maxPrice));
  if (query.guests) params.set("guests", String(query.guests));
  if (query.sort) params.set("sort", query.sort);
  params.set("page", String(query.page ?? 1));
  params.set("limit", String(query.limit ?? 6));
  const result = await publicFetch<unknown>(`${BASE_URL}/packages?${params.toString()}`);
  if (result.kind !== "ok") return null;
  const packages = normalizePackageList(result.data);
  return {
    packages,
    total: result.meta?.total ?? packages.length,
    totalPages: result.meta?.totalPages ?? 1,
    page: result.meta?.page ?? query.page ?? 1,
  };
};

export const fetchFeaturedPackages = async (): Promise<CateringPackage[]> => {
  const all = await fetchPackages();
  const featured = all.filter((pkg) => pkg.isFeatured);
  return (featured.length ? featured : all).slice(0, 3);
};

export const fetchPackage = async (id: string): Promise<CateringPackage | null> => {
  const result = await publicFetch<Record<string, unknown>>(
    `${BASE_URL}/packages/${encodeURIComponent(id)}`
  );
  if (result.kind === "ok") return normalizePackage(result.data);
  if (result.kind === "network-error" && demoMode()) {
    return demoPackages.find((pkg) => pkg.id === id) ?? null;
  }
  return null;
};

/** GET /packages/manager/my - own packages for a manager (including
 * hidden), every package for an admin. */
export const loadManagerPackages = async () =>
  authedLoad(`${BASE_URL}/packages/manager/my?limit=100`, normalizePackageList);
export const loadAdminPackages = async () => loadManagerPackages();
