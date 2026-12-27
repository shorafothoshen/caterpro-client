"use server";
import { getApiBaseUrl } from "@/lib/core/api-url";
import { authedLoad } from "@/lib/core/helpers";
import { normalizeProfile } from "@/lib/api/normalize";

const BASE_URL = getApiBaseUrl();

// users related apis

/** GET /users/me */
export const loadMyProfile = async () =>
  authedLoad(`${BASE_URL}/users/me`, (data) =>
    normalizeProfile((data ?? {}) as Record<string, unknown>)
  );
