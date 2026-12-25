import { getToken } from "@/lib/auth-client";
import { demoBookings, demoPackages, IMAGES } from "@/lib/demo-data";
import { apiUrl, demoMode } from "@/lib/utils";
import type { AdminStats, AdminUser, Booking, BookingStatus, Category, CateringPackage, HomeStats, MonthlyPoint, Payment, PaymentStatus, Role, StatusSlice, Testimonial, UserProfile } from "@/types";

/**
 * Data layer for the Express API (MentorLagbe pattern, base /api).
 *
 * Honesty rules (v5):
 * - Demo data is used ONLY when NEXT_PUBLIC_DEMO_MODE=true, and only when
 *   there is no token or the server cannot be reached at all. Pages check
 *   `fallback` on a failed load before showing demo data.
 * - A server HTTP error (400/401/403/404/409/500) is a real error. It is
 *   never turned into demo data or a fake success toast.
 * - A real empty list stays empty. With demo mode off, an unreachable
 *   server or a missing login shows an honest error/empty state.
 * - Mutations return { ok, demo, error }: demo=true means the change was
 *   applied locally in demo preview only and nothing was sent.
 */
type PublicResult<T> =
  | { kind: "ok"; data: T; meta?: { page: number; limit: number; total: number; totalPages: number } }
  | { kind: "http-error"; status: number; message: string }
  | { kind: "network-error" };

async function publicFetch<T>(path: string, init: RequestInit = {}): Promise<PublicResult<T>> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(`${apiUrl()}${path}`, {
      ...init,
      signal: controller.signal,
      cache: "no-store",
      headers: { "Content-Type": "application/json", ...(init.headers ?? {}) },
    });
    clearTimeout(timer);
    const json = await res.json().catch(() => null);
    if (!res.ok) return { kind: "http-error", status: res.status, message: serverMessage(json, res.status) };
    return { kind: "ok", data: (json?.data ?? json) as T, meta: json?.meta };
  } catch {
    return { kind: "network-error" };
  }
}

export function normalizePackage(raw: Record<string, unknown>): CateringPackage | null {
  if (!raw || typeof raw !== "object" || !(raw.id ?? raw._id)) return null;
  const image = String(raw.image ?? (Array.isArray(raw.images) ? raw.images[0] : "") ?? "") || IMAGES.banquet;
  return {
    id: String(raw.id ?? raw._id),
    name: String(raw.name ?? "Catering package"),
    description: String(raw.description ?? ""),
    category: String(raw.category ?? raw.categoryName ?? ""),
    image,
    images: Array.isArray(raw.images) && raw.images.length ? (raw.images as string[]) : [image],
    pricePerPerson: Number(raw.pricePerPerson ?? 0),
    minGuests: Number(raw.minGuests ?? 0),
    menuItems: Array.isArray(raw.menuItems) ? (raw.menuItems as CateringPackage["menuItems"]) : [],
    managerName: String(raw.managerName ?? ""),
    businessName: String(raw.businessName ?? ""),
    location: String(raw.location ?? ""),
    rating: Number(raw.rating ?? 0),
    totalReviews: Number(raw.totalReviews ?? 0),
    totalBookings: Number(raw.totalBookings ?? 0),
    isFeatured: Boolean(raw.isFeatured),
    isAvailable: raw.isAvailable !== false,
    isVisible: raw.isVisible !== false,
    additionalInfo: raw.additionalInfo ? String(raw.additionalInfo) : undefined,
    managerId: raw.managerId ? String(raw.managerId) : undefined,
  };
}

function normalizePackageList(data: unknown): CateringPackage[] {
  if (!Array.isArray(data)) return [];
  return data
    .map((item) => normalizePackage(item as Record<string, unknown>))
    .filter((pkg): pkg is CateringPackage => pkg !== null);
}

/** Load result shared by dashboard pages. `fallback` is true only when
 * demo data may be shown instead (no token / server unreachable, and the
 * caller still checks demoMode()). HTTP errors never fall back. */
export type LoadResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; fallback: boolean };

export type MutationResult<T> =
  | { ok: true; demo: false; data: T | null }
  | { ok: true; demo: true; data: null }
  | { ok: false; demo: false; error: string };

const NETWORK_ERROR = "Could not reach the server. Please check that the backend is running and try again.";
const NO_TOKEN_ERROR = "Please log in to see this page.";

export async function loadPackages(): Promise<LoadResult<CateringPackage[]>> {
  const result = await publicFetch<unknown>("/packages?limit=100");
  if (result.kind === "ok") return { ok: true, data: normalizePackageList(result.data) };
  if (result.kind === "http-error") return { ok: false, error: result.message, fallback: false };
  return { ok: false, error: NETWORK_ERROR, fallback: true };
}

export async function fetchPackages(): Promise<CateringPackage[]> {
  const result = await loadPackages();
  if (result.ok) return result.data;
  return result.fallback && demoMode() ? demoPackages : [];
}

export interface PackagesQuery {
  search?: string;
  categories?: string[];
  maxPrice?: number;
  guests?: number;
  sort?: string;
  page?: number;
  limit?: number;
}

export interface PackagesPage {
  packages: CateringPackage[];
  total: number;
  totalPages: number;
  page: number;
}

/**
 * GET /packages with backend search, filter, sort and pagination (v6).
 * The public packages page sends its filter state to the server instead
 * of downloading 100 packages and filtering in the browser. Returns
 * null when the server cannot answer, so the page shows an empty state
 * (or demo data in demo mode, handled by the caller).
 */
export async function fetchPackagesPage(query: PackagesQuery): Promise<PackagesPage | null> {
  const params = new URLSearchParams();
  if (query.search?.trim()) params.set("search", query.search.trim());
  if (query.categories?.length) params.set("category", query.categories.join(","));
  if (query.maxPrice) params.set("maxPrice", String(query.maxPrice));
  if (query.guests) params.set("guests", String(query.guests));
  if (query.sort) params.set("sort", query.sort);
  params.set("page", String(query.page ?? 1));
  params.set("limit", String(query.limit ?? 6));
  const result = await publicFetch<unknown>(`/packages?${params.toString()}`);
  if (result.kind !== "ok") return null;
  const packages = normalizePackageList(result.data);
  return {
    packages,
    total: result.meta?.total ?? packages.length,
    totalPages: result.meta?.totalPages ?? 1,
    page: result.meta?.page ?? query.page ?? 1,
  };
}

export async function fetchFeaturedPackages(): Promise<CateringPackage[]> {
  const all = await fetchPackages();
  const featured = all.filter((pkg) => pkg.isFeatured);
  return (featured.length ? featured : all).slice(0, 3);
}

export async function fetchPackage(id: string): Promise<CateringPackage | null> {
  const result = await publicFetch<Record<string, unknown>>(`/packages/${encodeURIComponent(id)}`);
  if (result.kind === "ok") return normalizePackage(result.data);
  if (result.kind === "network-error" && demoMode()) {
    return demoPackages.find((pkg) => pkg.id === id) ?? null;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Bookings (Step 4 server API, all routes need a JWT)
// ---------------------------------------------------------------------------

type AuthedResult<T> =
  | { kind: "ok"; data: T }
  | { kind: "http-error"; status: number; message: string }
  | { kind: "network-error" }
  | { kind: "no-token" };

function serverMessage(json: unknown, status: number): string {
  const body = (json ?? {}) as Record<string, unknown>;
  const sources = body.errorSources;
  if (Array.isArray(sources) && sources.length) {
    const first = sources[0] as Record<string, unknown>;
    if (typeof first?.message === "string" && first.message) return first.message;
  }
  if (typeof body.message === "string" && body.message) return body.message;
  if (typeof body.error === "string" && body.error) return body.error;
  if (status === 401) return "Your session has expired. Please log in again.";
  if (status === 403) return "You are not allowed to do this with your account.";
  return `The server returned an error (${status}). Please try again.`;
}

/** Fetch with the BetterAuth JWT. Never throws; the result says what happened. */
async function authedFetch<T>(path: string, init: RequestInit = {}): Promise<AuthedResult<T>> {
  let token: string | null = null;
  try {
    token = await getToken();
  } catch {
    token = null;
  }
  if (!token) return { kind: "no-token" };

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(`${apiUrl()}${path}`, {
      ...init,
      signal: controller.signal,
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...(init.headers ?? {}),
      },
    });
    clearTimeout(timer);
    const json = await res.json().catch(() => null);
    if (!res.ok) return { kind: "http-error", status: res.status, message: serverMessage(json, res.status) };
    return { kind: "ok", data: (json?.data ?? json) as T };
  } catch {
    return { kind: "network-error" };
  }
}

const BOOKING_STATUSES: BookingStatus[] = [
  "pending", "confirmed", "preparation", "in-progress", "completed", "rejected", "cancelled",
];
const PAYMENT_STATUSES: PaymentStatus[] = ["unpaid", "pending", "paid", "failed", "refunded"];

/**
 * Server booking -> client Booking type. The server already sends the flat
 * fields (packageName, packageImage, category, pricePerPerson, ...) plus
 * packageSnapshot and statusHistory, so this only fills safe defaults and
 * trims an ISO datetime eventDate down to the YYYY-MM-DD the UI expects.
 */
function normalizeBooking(raw: Record<string, unknown>): Booking | null {
  if (!raw || typeof raw !== "object") return null;
  const snapshot = (raw.packageSnapshot ?? {}) as Record<string, unknown>;
  const status = BOOKING_STATUSES.includes(raw.status as BookingStatus)
    ? (raw.status as BookingStatus)
    : "pending";
  const paymentStatus = PAYMENT_STATUSES.includes(raw.paymentStatus as PaymentStatus)
    ? (raw.paymentStatus as PaymentStatus)
    : "pending";
  const eventDate = String(raw.eventDate ?? "");
  return {
    id: String(raw.id ?? raw._id ?? ""),
    packageId: String(raw.packageId ?? ""),
    packageName: String(raw.packageName ?? snapshot.name ?? "Catering package"),
    packageImage: String(raw.packageImage ?? snapshot.image ?? "") || IMAGES.banquet,
    category: String(raw.category ?? snapshot.category ?? ""),
    customerName: String(raw.customerName ?? ""),
    customerEmail: String(raw.customerEmail ?? ""),
    customerPhone: String(raw.customerPhone ?? ""),
    managerName: String(raw.managerName ?? ""),
    businessName: String(raw.businessName ?? ""),
    eventType: String(raw.eventType ?? raw.category ?? snapshot.category ?? ""),
    eventDate: eventDate.length > 10 ? eventDate.slice(0, 10) : eventDate,
    location: String(raw.location ?? ""),
    guestCount: Number(raw.guestCount ?? 0),
    specialInstructions: String(raw.specialInstructions ?? ""),
    pricePerPerson: Number(raw.pricePerPerson ?? snapshot.pricePerPerson ?? 0),
    totalAmount: Number(raw.totalAmount ?? 0),
    status,
    paymentStatus,
    customerId: raw.customerId ? String(raw.customerId) : undefined,
    managerId: raw.managerId ? String(raw.managerId) : undefined,
    createdAt: raw.createdAt ? String(raw.createdAt) : undefined,
    packageSnapshot: Array.isArray(snapshot.menuItems)
      ? { menuItems: snapshot.menuItems as NonNullable<Booking["packageSnapshot"]>["menuItems"] }
      : undefined,
  };
}

function normalizeBookingList(data: unknown): Booking[] | null {
  if (!Array.isArray(data)) return null;
  return data
    .map((item) => normalizeBooking(item as Record<string, unknown>))
    .filter((b): b is Booking => b !== null && b.id !== "");
}

export type CreateBookingResult =
  | { ok: true; demo: false; booking: Booking | null }
  | { ok: true; demo: true }
  | { ok: false; demo: false; error: string };

/**
 * POST /bookings (customer only). The backend computes the total itself.
 * A server error is returned as a real error, never as demo success.
 */
export async function createBookingRequest(payload: Record<string, unknown>): Promise<CreateBookingResult> {
  const result = await authedFetch<Record<string, unknown>>("/bookings", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  if (result.kind === "ok") {
    return { ok: true, demo: false, booking: normalizeBooking(result.data) };
  }
  if (result.kind === "http-error") {
    return { ok: false, demo: false, error: result.message };
  }
  // No token, or the server could not be reached at all.
  if (demoMode()) return { ok: true, demo: true };
  return {
    ok: false,
    demo: false,
    error: result.kind === "no-token"
      ? "Please log in as a customer to send a booking request."
      : "Could not reach the server. Please check your connection and try again.",
  };
}

/**
 * Booking list fetchers. They return:
 * - Booking[] when the API answered (an empty array is a real empty list),
 * - null on no token / server error / unreachable server, so the caller can
 *   fall back to demo data in demo mode, or show an empty state otherwise.
 */
export async function fetchMyBookings(): Promise<Booking[] | null> {
  const result = await authedFetch<unknown>("/bookings/my");
  return result.kind === "ok" ? normalizeBookingList(result.data) : null;
}

export async function fetchManagerBookings(): Promise<Booking[] | null> {
  const result = await authedFetch<unknown>("/bookings/manager/my");
  return result.kind === "ok" ? normalizeBookingList(result.data) : null;
}

export async function fetchAdminBookings(): Promise<Booking[] | null> {
  // Admin list is paginated ({ data, meta }); take the largest page the
  // server allows so the table shows everything for assignment scale.
  const result = await authedFetch<unknown>("/bookings/admin/all?limit=100");
  return result.kind === "ok" ? normalizeBookingList(result.data) : null;
}

export async function fetchBookingById(id: string): Promise<Booking | null> {
  const result = await authedFetch<Record<string, unknown>>(`/bookings/${encodeURIComponent(id)}`);
  return result.kind === "ok" ? normalizeBooking(result.data) : null;
}

/**
 * PATCH /bookings/:id/status (owning manager only, strict one-step flow).
 * Returns the updated booking, or null when the call did not succeed, so
 * the caller can revert its optimistic update and show an error.
 */
export async function updateBookingStatus(id: string, status: BookingStatus): Promise<Booking | null> {
  const result = await authedFetch<Record<string, unknown>>(`/bookings/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
  return result.kind === "ok" ? normalizeBooking(result.data) : null;
}

/**
 * PATCH /bookings/:id/cancel (the customer, pending bookings only).
 * Returns the cancelled booking, or null when the call did not succeed.
 */
export async function cancelBooking(id: string): Promise<Booking | null> {
  const result = await authedFetch<Record<string, unknown>>(`/bookings/${encodeURIComponent(id)}/cancel`, {
    method: "PATCH",
  });
  return result.kind === "ok" ? normalizeBooking(result.data) : null;
}

export const getDemoBookings = (): Booking[] => demoBookings;

// ---------------------------------------------------------------------------
// v5 wiring: dashboards, payments, users, categories, profile, contact.
// Every loader returns LoadResult and every mutation MutationResult, so a
// page can show real data, demo data (demo mode + fallback only), or an
// honest error - never a fake success.
// ---------------------------------------------------------------------------

function toLoadResult<T>(result: AuthedResult<unknown>, normalize: (data: unknown) => T): LoadResult<T> {
  if (result.kind === "ok") return { ok: true, data: normalize(result.data) };
  if (result.kind === "http-error") return { ok: false, error: result.message, fallback: false };
  if (result.kind === "no-token") return { ok: false, error: NO_TOKEN_ERROR, fallback: true };
  return { ok: false, error: NETWORK_ERROR, fallback: true };
}

async function authedLoad<T>(path: string, normalize: (data: unknown) => T): Promise<LoadResult<T>> {
  return toLoadResult(await authedFetch<unknown>(path), normalize);
}

async function authedMutation<T>(
  path: string,
  init: RequestInit,
  normalize?: (data: unknown) => T | null
): Promise<MutationResult<T>> {
  const result = await authedFetch<unknown>(path, init);
  if (result.kind === "ok") {
    return { ok: true, demo: false, data: normalize ? normalize(result.data) : (result.data as T) };
  }
  if (result.kind === "http-error") return { ok: false, demo: false, error: result.message };
  if (demoMode()) return { ok: true, demo: true, data: null };
  return {
    ok: false,
    demo: false,
    error: result.kind === "no-token" ? NO_TOKEN_ERROR : NETWORK_ERROR,
  };
}

/** Booking loaders with error detail (the plain fetchers above stay for
 * pages that only need the list or null). */
export const loadMyBookings = () =>
  authedLoad("/bookings/my?limit=100", (data) => normalizeBookingList(data) ?? []);
export const loadManagerBookings = () =>
  authedLoad("/bookings/manager/my?limit=100", (data) => normalizeBookingList(data) ?? []);
export const loadAdminBookings = () =>
  authedLoad("/bookings/admin/all?limit=100", (data) => normalizeBookingList(data) ?? []);
export const loadBookingById = (id: string) =>
  authedLoad(`/bookings/${encodeURIComponent(id)}`, (data) =>
    normalizeBooking(data as Record<string, unknown>)
  );
export const updateBookingStatusResult = (id: string, status: BookingStatus) =>
  authedMutation<Booking>(
    `/bookings/${encodeURIComponent(id)}/status`,
    { method: "PATCH", body: JSON.stringify({ status }) },
    (data) => normalizeBooking(data as Record<string, unknown>)
  );

// --- Payments ---------------------------------------------------------------

function normalizePayment(raw: Record<string, unknown>): Payment | null {
  if (!raw || typeof raw !== "object" || !(raw.id ?? raw._id)) return null;
  const status = PAYMENT_STATUSES.includes(raw.status as PaymentStatus)
    ? (raw.status as PaymentStatus)
    : "pending";
  const dateRaw = String(raw.paidAt ?? raw.createdAt ?? raw.date ?? "");
  return {
    id: String(raw.id ?? raw._id),
    bookingId: String(raw.bookingId ?? ""),
    customerName: String(raw.customerName ?? "Customer"),
    managerName: String(raw.managerName ?? ""),
    businessName: String(raw.businessName ?? ""),
    amount: Number(raw.amount ?? 0),
    method: String(raw.method ?? "Stripe"),
    tranId: String(raw.tranId ?? raw.stripeSessionId ?? ""),
    status,
    date: dateRaw ? dateRaw.slice(0, 10) : new Date().toISOString().slice(0, 10),
    customerId: raw.customerId ? String(raw.customerId) : undefined,
    managerId: raw.managerId ? String(raw.managerId) : undefined,
    currency: raw.currency ? String(raw.currency) : undefined,
    paidAt: raw.paidAt ? String(raw.paidAt) : null,
  };
}

const normalizePaymentList = (data: unknown): Payment[] =>
  Array.isArray(data)
    ? data
        .map((item) => normalizePayment(item as Record<string, unknown>))
        .filter((pay): pay is Payment => pay !== null)
    : [];

/** GET /payments/history/:userId - the customer themself, or admin. */
export const loadMyPayments = (userId: string) =>
  authedLoad(`/payments/history/${encodeURIComponent(userId)}?limit=100`, normalizePaymentList);
/** GET /payments/manager/my */
export const loadManagerPayments = () =>
  authedLoad("/payments/manager/my?limit=100", normalizePaymentList);
/** GET /admin/transactions (admin) */
export const loadAdminTransactions = (limit = 100) =>
  authedLoad(`/admin/transactions?limit=${limit}`, normalizePaymentList);

// --- Admin ------------------------------------------------------------------

function normalizeAdminStats(raw: Record<string, unknown>): AdminStats {
  const num = (value: unknown) => Number(value ?? 0) || 0;
  return {
    totalUsers: num(raw.totalUsers),
    totalCustomers: num(raw.totalCustomers),
    totalManagers: num(raw.totalManagers),
    totalAdmins: num(raw.totalAdmins),
    totalPackages: num(raw.totalPackages),
    totalBookings: num(raw.totalBookings),
    totalRevenue: num(raw.totalRevenue),
    totalPaidPayments: num(raw.totalPaidPayments),
    monthlyRevenue: Array.isArray(raw.monthlyRevenue)
      ? (raw.monthlyRevenue as Record<string, unknown>[]).map((row) => ({
          year: num(row.year),
          month: num(row.month),
          revenue: num(row.revenue),
          payments: num(row.payments),
        }))
      : [],
    bookingStatusDistribution: Array.isArray(raw.bookingStatusDistribution)
      ? (raw.bookingStatusDistribution as Record<string, unknown>[]).map((row) => ({
          status: String(row.status ?? ""),
          count: num(row.count),
        }))
      : [],
    popularPackages: Array.isArray(raw.popularPackages)
      ? (raw.popularPackages as Record<string, unknown>[]).map((row) => ({
          packageId: String(row.packageId ?? ""),
          packageName: String(row.packageName ?? "Catering package"),
          totalBookings: num(row.totalBookings),
          totalAmount: num(row.totalAmount),
        }))
      : [],
    awaitingPaymentCount: num(raw.awaitingPaymentCount),
    awaitingPayment: normalizeBookingList(raw.awaitingPayment) ?? [],
  };
}

/** GET /admin/stats - aggregation analytics (admin only). */
export const loadAdminStats = () =>
  authedLoad("/admin/stats", (data) => normalizeAdminStats((data ?? {}) as Record<string, unknown>));

function normalizeAdminUser(raw: Record<string, unknown>): AdminUser | null {
  if (!raw || typeof raw !== "object" || !(raw.id ?? raw._id)) return null;
  const role: Role = raw.role === "manager" || raw.role === "admin" ? raw.role : "customer";
  const joinedRaw = String(raw.createdAt ?? "");
  return {
    id: String(raw.id ?? raw._id),
    name: String(raw.name ?? "CaterPro user"),
    email: String(raw.email ?? ""),
    phone: String(raw.phone ?? ""),
    role,
    businessName: raw.businessName ? String(raw.businessName) : undefined,
    location: String(raw.address ?? ""),
    isActive: raw.isActive !== false,
    joined: joinedRaw ? joinedRaw.slice(0, 10) : "",
    totalBookings: null,
  };
}

/** GET /admin/users?role=... */
export const loadAdminUsers = (role: "manager" | "customer") =>
  authedLoad(`/admin/users?role=${role}&limit=100`, (data) =>
    Array.isArray(data)
      ? data
          .map((item) => normalizeAdminUser(item as Record<string, unknown>))
          .filter((user): user is AdminUser => user !== null)
      : []
  );

/** PATCH /admin/users/:id - role change and/or activate-deactivate. The
 * changed user must log out and back in to get a JWT with the new role. */
export const updateAdminUser = (id: string, patch: { role?: Role; isActive?: boolean }) =>
  authedMutation<AdminUser>(
    `/admin/users/${encodeURIComponent(id)}`,
    { method: "PATCH", body: JSON.stringify(patch) },
    (data) => normalizeAdminUser(data as Record<string, unknown>)
  );

// --- Packages (manager + admin) ----------------------------------------------

/** GET /packages/manager/my - own packages for a manager (including
 * hidden), every package for an admin. */
export const loadManagerPackages = () =>
  authedLoad("/packages/manager/my?limit=100", normalizePackageList);
export const loadAdminPackages = loadManagerPackages;

export interface PackagePayload {
  name: string;
  description: string;
  category: string;
  image: string;
  images: string[];
  pricePerPerson: number;
  minGuests: number;
  menuItems: CateringPackage["menuItems"];
  isAvailable?: boolean;
  isVisible?: boolean;
}

/** POST /packages (manager only; managerId comes from the token). */
export const createPackage = (payload: PackagePayload) =>
  authedMutation<CateringPackage>(
    "/packages",
    { method: "POST", body: JSON.stringify(payload) },
    (data) => normalizePackage(data as Record<string, unknown>)
  );

/** PATCH /packages/:id (owning manager or admin). */
export const updatePackage = (id: string, payload: Partial<PackagePayload>) =>
  authedMutation<CateringPackage>(
    `/packages/${encodeURIComponent(id)}`,
    { method: "PATCH", body: JSON.stringify(payload) },
    (data) => normalizePackage(data as Record<string, unknown>)
  );

/** PATCH /packages/:id/visibility (admin only). */
export const updatePackageVisibility = (
  id: string,
  patch: { isVisible?: boolean; isFeatured?: boolean; isAvailable?: boolean }
) =>
  authedMutation<CateringPackage>(
    `/packages/${encodeURIComponent(id)}/visibility`,
    { method: "PATCH", body: JSON.stringify(patch) },
    (data) => normalizePackage(data as Record<string, unknown>)
  );

/** DELETE /packages/:id (owning manager or admin). */
export const deletePackage = (id: string) =>
  authedMutation<{ id: string }>(`/packages/${encodeURIComponent(id)}`, { method: "DELETE" });

// --- Categories ---------------------------------------------------------------

function normalizeCategory(raw: Record<string, unknown>): Category | null {
  if (!raw || typeof raw !== "object" || !(raw.id ?? raw._id ?? raw.slug)) return null;
  return {
    id: String(raw.id ?? raw._id ?? raw.slug),
    name: String(raw.name ?? ""),
    slug: String(raw.slug ?? raw.id ?? raw._id ?? ""),
    description: String(raw.description ?? ""),
    image: String(raw.image ?? "") || IMAGES.banquet,
    packageCount: Number(raw.packageCount ?? 0) || 0,
  };
}

/** GET /categories - public, packageCount from the server aggregation. */
export async function loadCategories(): Promise<LoadResult<Category[]>> {
  const result = await publicFetch<unknown>("/categories");
  if (result.kind === "ok") {
    return {
      ok: true,
      data: Array.isArray(result.data)
        ? result.data
            .map((item) => normalizeCategory(item as Record<string, unknown>))
            .filter((cat): cat is Category => cat !== null)
        : [],
    };
  }
  if (result.kind === "http-error") return { ok: false, error: result.message, fallback: false };
  return { ok: false, error: NETWORK_ERROR, fallback: true };
}

/** Category names from GET /categories for filter and form dropdowns.
 * Falls back to the built-in list in demo mode, on error, or when the
 * server has no categories yet, so the UI never breaks. */
export async function loadCategoryNames(fallback: readonly string[]): Promise<string[]> {
  if (demoMode()) return [...fallback];
  const result = await loadCategories();
  if (result.ok && result.data.length) {
    return result.data.map((cat) => cat.name).filter(Boolean);
  }
  return [...fallback];
}

export interface CategoryPayload {
  name: string;
  description: string;
  image: string;
}

/** POST /categories (admin only). */
export const createCategory = (payload: CategoryPayload) =>
  authedMutation<Category>(
    "/categories",
    { method: "POST", body: JSON.stringify(payload) },
    (data) => normalizeCategory(data as Record<string, unknown>)
  );

/** PATCH /categories/:id (admin only). Renaming does not rewrite the
 * category name stored on existing packages - see the README note. */
export const updateCategory = (id: string, payload: Partial<CategoryPayload>) =>
  authedMutation<Category>(
    `/categories/${encodeURIComponent(id)}`,
    { method: "PATCH", body: JSON.stringify(payload) },
    (data) => normalizeCategory(data as Record<string, unknown>)
  );

/** DELETE /categories/:id (admin only; the server refuses with 409 while
 * packages still use the category). */
export const deleteCategory = (id: string) =>
  authedMutation<{ id: string }>(`/categories/${encodeURIComponent(id)}`, { method: "DELETE" });

// --- Profile ------------------------------------------------------------------

function normalizeProfile(raw: Record<string, unknown>): UserProfile {
  const role: Role = raw.role === "manager" || raw.role === "admin" ? raw.role : "customer";
  return {
    id: String(raw.id ?? raw._id ?? ""),
    name: String(raw.name ?? ""),
    email: String(raw.email ?? ""),
    phone: String(raw.phone ?? ""),
    role,
    image: String(raw.image ?? ""),
    businessName: String(raw.businessName ?? ""),
    businessDescription: String(raw.businessDescription ?? ""),
    address: String(raw.address ?? ""),
    isActive: raw.isActive !== false,
  };
}

/** GET /users/me */
export const loadMyProfile = () =>
  authedLoad("/users/me", (data) => normalizeProfile((data ?? {}) as Record<string, unknown>));

/** PATCH /users/me - role and email can never be changed here. */
export const updateMyProfile = (patch: Partial<Omit<UserProfile, "id" | "email" | "role" | "isActive">>) =>
  authedMutation<UserProfile>(
    "/users/me",
    { method: "PATCH", body: JSON.stringify(patch) },
    (data) => normalizeProfile((data ?? {}) as Record<string, unknown>)
  );

// --- Contact + home (public) ---------------------------------------------------

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

/** POST /contact - public. Success only when the server saved it. In demo
 * mode with no server, demo=true so the UI can say nothing was sent. */
export async function sendContactMessage(payload: ContactPayload): Promise<MutationResult<{ id: string }>> {
  const result = await publicFetch<{ id: string }>("/contact", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (result.kind === "ok") return { ok: true, demo: false, data: result.data };
  if (result.kind === "http-error") return { ok: false, demo: false, error: result.message };
  if (demoMode()) return { ok: true, demo: true, data: null };
  return { ok: false, demo: false, error: NETWORK_ERROR };
}

/** GET /home/stats - public platform numbers. */
export async function loadHomeStats(): Promise<LoadResult<HomeStats>> {
  const result = await publicFetch<Record<string, unknown>>("/home/stats");
  if (result.kind === "ok") {
    const raw = result.data ?? {};
    const num = (value: unknown) => Number(value ?? 0) || 0;
    return {
      ok: true,
      data: {
        totalPackages: num(raw.totalPackages),
        averageRating: num(raw.averageRating),
        completedEvents: num(raw.completedEvents),
        totalCustomers: num(raw.totalCustomers),
        totalManagers: num(raw.totalManagers),
        totalCategories: num(raw.totalCategories),
      },
    };
  }
  if (result.kind === "http-error") return { ok: false, error: result.message, fallback: false };
  return { ok: false, error: NETWORK_ERROR, fallback: true };
}

/** GET /home/testimonials - top rated real reviews. Empty until customers
 * review completed and paid bookings. */
export async function loadTestimonials(): Promise<LoadResult<Testimonial[]>> {
  const result = await publicFetch<unknown>("/home/testimonials?limit=6");
  if (result.kind === "ok") {
    return {
      ok: true,
      data: Array.isArray(result.data)
        ? (result.data as Record<string, unknown>[])
            .map((row) => ({
              name: String(row.customerName ?? "CaterPro customer"),
              event: "Verified CaterPro booking",
              rating: Math.min(5, Math.max(1, Number(row.rating ?? 5) || 5)),
              text: String(row.comment ?? ""),
            }))
            .filter((item) => item.text)
        : [],
    };
  }
  if (result.kind === "http-error") return { ok: false, error: result.message, fallback: false };
  return { ok: false, error: NETWORK_ERROR, fallback: true };
}

// --- Chart series helpers (computed from real rows, last 6 months) -----------

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function lastSixMonths(): { key: string; point: MonthlyPoint }[] {
  const now = new Date();
  const rows: { key: string; point: MonthlyPoint }[] = [];
  for (let offset = 5; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    rows.push({
      key: `${date.getFullYear()}-${date.getMonth() + 1}`,
      point: { month: MONTH_LABELS[date.getMonth()], bookings: 0, revenue: 0 },
    });
  }
  return rows;
}

function monthKey(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${date.getMonth() + 1}`;
}

/** Paid revenue per month from real payment rows. */
export function monthlyRevenueFromPayments(payments: Payment[]): MonthlyPoint[] {
  const rows = lastSixMonths();
  const byKey = new Map(rows.map((row) => [row.key, row.point]));
  for (const payment of payments) {
    if (payment.status !== "paid") continue;
    const point = byKey.get(monthKey(payment.paidAt || payment.date));
    if (point) {
      point.revenue += payment.amount;
      point.bookings += 1;
    }
  }
  return rows.map((row) => row.point);
}

/** Bookings per month from real booking rows (created date, event date as
 * the demo-data fallback). */
export function monthlyBookingsFromBookings(bookings: Booking[]): MonthlyPoint[] {
  const rows = lastSixMonths();
  const byKey = new Map(rows.map((row) => [row.key, row.point]));
  for (const booking of bookings) {
    const point = byKey.get(monthKey(booking.createdAt || booking.eventDate));
    if (point) {
      point.bookings += 1;
      point.revenue += booking.totalAmount;
    }
  }
  return rows.map((row) => row.point);
}

/** Admin monthly revenue from the /admin/stats aggregation rows. */
export function monthlyRevenueFromStats(stats: AdminStats): MonthlyPoint[] {
  const rows = lastSixMonths();
  const byKey = new Map(rows.map((row) => [row.key, row.point]));
  for (const row of stats.monthlyRevenue) {
    const point = byKey.get(`${row.year}-${row.month}`);
    if (point) {
      point.revenue = row.revenue;
      point.bookings = row.payments;
    }
  }
  return rows.map((row) => row.point);
}

const STATUS_SLICE_STYLE: Record<string, { name: string; color: string }> = {
  pending: { name: "Pending", color: "#6B1F2A" },
  confirmed: { name: "Confirmed", color: "#E9A13B" },
  preparation: { name: "Preparation", color: "#C65D3A" },
  "in-progress": { name: "In Progress", color: "#B98A7A" },
  completed: { name: "Completed", color: "#7A9B76" },
  rejected: { name: "Rejected", color: "#C0392B" },
  cancelled: { name: "Cancelled", color: "#D8C7B2" },
};

/** Donut slices from the /admin/stats status distribution. */
export function statusSlicesFromStats(stats: AdminStats): StatusSlice[] {
  return stats.bookingStatusDistribution
    .filter((row) => row.count > 0)
    .map((row) => {
      const style = STATUS_SLICE_STYLE[row.status] ?? { name: row.status, color: "#B98A7A" };
      return { name: style.name, value: row.count, color: style.color };
    });
}
