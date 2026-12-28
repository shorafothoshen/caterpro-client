import { IMAGES } from "@/lib/constants";
import type { Booking, BookingStatus, PaymentStatus } from "@/lib/types/bookings";
import type { Category, CateringPackage } from "@/lib/types/packages";
import type { Payment } from "@/lib/types/payments";
import type { AdminUser, Role, UserProfile } from "@/lib/types/users";
import type { AdminStats } from "@/lib/types/home";

// Server response -> client type mapping, shared by lib/api domains.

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

export function normalizePackageList(data: unknown): CateringPackage[] {
  if (!Array.isArray(data)) return [];
  return data
    .map((item) => normalizePackage(item as Record<string, unknown>))
    .filter((pkg): pkg is CateringPackage => pkg !== null);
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
export function normalizeBooking(raw: Record<string, unknown>): Booking | null {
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

export function normalizeBookingList(data: unknown): Booking[] | null {
  if (!Array.isArray(data)) return null;
  return data
    .map((item) => normalizeBooking(item as Record<string, unknown>))
    .filter((b): b is Booking => b !== null && b.id !== "");
}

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

export const normalizePaymentList = (data: unknown): Payment[] =>
  Array.isArray(data)
    ? data
        .map((item) => normalizePayment(item as Record<string, unknown>))
        .filter((pay): pay is Payment => pay !== null)
    : [];

export function normalizeAdminStats(raw: Record<string, unknown>): AdminStats {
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

export function normalizeAdminUser(raw: Record<string, unknown>): AdminUser | null {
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
    location: String(raw.location ?? raw.address ?? ""),
    isActive: raw.isActive !== false,
    joined: joinedRaw ? joinedRaw.slice(0, 10) : "",
    totalBookings: Number(raw.totalBookings ?? 0) || 0,
  };
}

export function normalizeCategory(raw: Record<string, unknown>): Category | null {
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

export function normalizeProfile(raw: Record<string, unknown>): UserProfile {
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
