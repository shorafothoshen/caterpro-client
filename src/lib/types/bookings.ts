import type { MenuItem } from "@/lib/types/packages";

export type BookingStatus = "pending" | "confirmed" | "preparation" | "in-progress" | "completed" | "rejected" | "cancelled";
export type PaymentStatus = "unpaid" | "pending" | "paid" | "failed" | "refunded";

export interface Booking {
  id: string; packageId: string; packageName: string; packageImage: string; category: string;
  customerName: string; customerEmail: string; customerPhone: string;
  managerName: string; businessName: string;
  eventType: string; eventDate: string; location: string; guestCount: number;
  specialInstructions: string; pricePerPerson: number; totalAmount: number;
  status: BookingStatus; paymentStatus: PaymentStatus; customerId?: string; managerId?: string; createdAt?: string;
  // Real API bookings carry the package menu snapshot from booking time.
  packageSnapshot?: { menuItems: MenuItem[] };
}
export type CreateBookingResult =
  | { ok: true; demo: false; booking: Booking | null }
  | { ok: true; demo: true }
  | { ok: false; demo: false; error: string };
