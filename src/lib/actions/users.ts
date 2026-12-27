"use server";
import { authedMutation } from "@/lib/core/helpers";
import { normalizeAdminUser, normalizeProfile } from "@/lib/api/normalize";
import type { AdminUser, Role, UserProfile } from "@/lib/types/users";

const BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/$/, "");

// users related actions

/** PATCH /admin/users/:id - role change and/or activate-deactivate. The
 * changed user must log out and back in to get a JWT with the new role. */
export const updateAdminUser = async (id: string, patch: { role?: Role; isActive?: boolean }) =>
  authedMutation<AdminUser>(
    `${BASE_URL}/admin/users/${encodeURIComponent(id)}`,
    "PATCH",
    patch,
    (data) => normalizeAdminUser(data as Record<string, unknown>)
  );

/** PATCH /users/me - role and email can never be changed here. */
export const updateMyProfile = async (
  patch: Partial<Omit<UserProfile, "id" | "email" | "role" | "isActive">>
) =>
  authedMutation<UserProfile>(`${BASE_URL}/users/me`, "PATCH", patch, (data) =>
    normalizeProfile((data ?? {}) as Record<string, unknown>)
  );
