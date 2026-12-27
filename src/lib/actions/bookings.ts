"use server";
import { getApiBaseUrl } from "@/lib/core/api-url";
import { authedMutation } from "@/lib/core/helpers";
import { normalizeBooking } from "@/lib/api/normalize";
import type { Booking, BookingStatus, CreateBookingResult } from "@/lib/types/bookings";

const BASE_URL = getApiBaseUrl();

// bookings related actions

/** POST /bookings (customer only). The backend computes the total. */
export const createBookingRequest = async (
  payload: Record<string, unknown>
): Promise<CreateBookingResult> => {
  const result = await authedMutation<Booking>(
    `${BASE_URL}/bookings`,
    "POST",
    payload,
    (data) => normalizeBooking(data as Record<string, unknown>)
  );
  if (result.ok) return { ok: true, booking: result.data };
  return {
    ok: false,
    error:
      result.error === "Please log in to see this page."
        ? "Please log in as a customer to send a booking request."
        : result.error,
  };
};

/** PATCH /bookings/:id/status (owning manager, strict one-step flow). */
export const updateBookingStatusResult = async (id: string, status: BookingStatus) =>
  authedMutation<Booking>(
    `${BASE_URL}/bookings/${encodeURIComponent(id)}/status`,
    "PATCH",
    { status },
    (data) => normalizeBooking(data as Record<string, unknown>)
  );

export const updateBookingStatus = async (id: string, status: BookingStatus): Promise<Booking | null> => {
  const result = await updateBookingStatusResult(id, status);
  return result.ok ? result.data : null;
};

/** PATCH /bookings/:id/cancel (the customer, pending bookings only). */
export const cancelBooking = async (id: string): Promise<Booking | null> => {
  const result = await authedMutation<Booking>(
    `${BASE_URL}/bookings/${encodeURIComponent(id)}/cancel`,
    "PATCH",
    undefined,
    (data) => normalizeBooking(data as Record<string, unknown>)
  );
  return result.ok ? result.data : null;
};
