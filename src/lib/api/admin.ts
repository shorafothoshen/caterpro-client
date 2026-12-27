"use server";
import { authedLoad } from "@/lib/core/helpers";
import { normalizeAdminStats, normalizeAdminUser } from "@/lib/api/normalize";
import type { AdminUser } from "@/lib/types/users";

const BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/$/, "");

// admin related apis

/** GET /admin/stats - aggregation analytics (admin only). */
export const loadAdminStats = async () =>
  authedLoad(`${BASE_URL}/admin/stats`, (data) =>
    normalizeAdminStats((data ?? {}) as Record<string, unknown>)
  );

/** GET /admin/users?role=... */
export const loadAdminUsers = async (role: "manager" | "customer") =>
  authedLoad(`${BASE_URL}/admin/users?role=${role}&limit=100`, (data) =>
    Array.isArray(data)
      ? data
          .map((item) => normalizeAdminUser(item as Record<string, unknown>))
          .filter((user): user is AdminUser => user !== null)
      : []
  );
