"use server";
import { authedMutation } from "@/lib/core/helpers";
import { normalizePackage } from "@/lib/api/normalize";
import type { CateringPackage, PackagePayload } from "@/lib/types/packages";

const BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/$/, "");

// packages related actions

/** POST /packages (manager only; managerId comes from the token). */
export const createPackage = async (payload: PackagePayload) =>
  authedMutation<CateringPackage>(`${BASE_URL}/packages`, "POST", payload, (data) =>
    normalizePackage(data as Record<string, unknown>)
  );

/** PATCH /packages/:id (owning manager or admin). */
export const updatePackage = async (id: string, payload: Partial<PackagePayload>) =>
  authedMutation<CateringPackage>(
    `${BASE_URL}/packages/${encodeURIComponent(id)}`,
    "PATCH",
    payload,
    (data) => normalizePackage(data as Record<string, unknown>)
  );

/** PATCH /packages/:id/visibility (admin only). */
export const updatePackageVisibility = async (
  id: string,
  patch: { isVisible?: boolean; isFeatured?: boolean; isAvailable?: boolean }
) =>
  authedMutation<CateringPackage>(
    `${BASE_URL}/packages/${encodeURIComponent(id)}/visibility`,
    "PATCH",
    patch,
    (data) => normalizePackage(data as Record<string, unknown>)
  );

/** DELETE /packages/:id (owning manager or admin). */
export const deletePackage = async (id: string) =>
  authedMutation<{ id: string }>(`${BASE_URL}/packages/${encodeURIComponent(id)}`, "DELETE");
