"use server";
import { authedLoad } from "@/lib/core/helpers";
import { normalizeBooking, normalizeBookingList } from "@/lib/api/normalize";
import type { Booking } from "@/lib/types/bookings";

const BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/$/, "");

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

/** Plain list fetchers: the list, or null so the caller can fall back
 * to demo data in demo mode or show an empty state otherwise. */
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
