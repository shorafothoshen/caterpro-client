"use server";
import { getApiBaseUrl } from "@/lib/core/api-url";
import { authedLoad } from "@/lib/core/helpers";
import { normalizeBooking, normalizeBookingList } from "@/lib/api/normalize";
import type { Booking } from "@/lib/types/bookings";

const BASE_URL = getApiBaseUrl();

// bookings related apis

export const loadMyBookings = async () =>
  authedLoad(`${BASE_URL}/bookings/my?limit=100`, (data) => normalizeBookingList(data) ?? []);
export const loadManagerBookings = async () =>
  authedLoad(`${BASE_URL}/bookings/manager/my?limit=100`, (data) => normalizeBookingList(data) ?? []);
export const loadAdminBookings = async () =>
  authedLoad(`${BASE_URL}/bookings/admin/all?limit=100`, (data) => normalizeBookingList(data) ?? []);
export const loadBookingById = async (id: string) =>
  authedLoad(`${BASE_URL}/bookings/${encodeURIComponent(id)}`, (data) =>
    normalizeBooking(data as Record<string, unknown>)
  );

/** Plain list fetchers: the server list (empty stays empty), or null
 * when the load failed so the caller can show a soft error with retry. */
export const fetchMyBookings = async (): Promise<Booking[] | null> => {
  const result = await loadMyBookings();
  return result.ok ? result.data : null;
};
export const fetchManagerBookings = async (): Promise<Booking[] | null> => {
  const result = await loadManagerBookings();
  return result.ok ? result.data : null;
};
export const fetchAdminBookings = async (): Promise<Booking[] | null> => {
  const result = await loadAdminBookings();
  return result.ok ? result.data : null;
};
export const fetchBookingById = async (id: string): Promise<Booking | null> => {
  const result = await loadBookingById(id);
  return result.ok ? result.data : null;
};
