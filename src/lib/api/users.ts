"use server";
import { authedLoad } from "@/lib/core/helpers";
import { normalizeProfile } from "@/lib/api/normalize";

const BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/$/, "");

// users related apis

/** GET /users/me */
export const loadMyProfile = async () =>
  authedLoad(`${BASE_URL}/users/me`, (data) =>
    normalizeProfile((data ?? {}) as Record<string, unknown>)
  );
