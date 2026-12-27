"use server";
import { getApiBaseUrl } from "@/lib/core/api-url";
import { authedMutation } from "@/lib/core/helpers";
import type { MutationResult } from "@/lib/types/api";

const BASE_URL = getApiBaseUrl();

// reviews related actions

/** POST /reviews - customer, after a completed and paid booking. */
export const submitReview = async (
  bookingId: string,
  rating: number,
  comment: string
): Promise<MutationResult<{ id: string }>> =>
  authedMutation<{ id: string }>(`${BASE_URL}/reviews`, "POST", {
    bookingId,
    rating,
    comment,
  });
