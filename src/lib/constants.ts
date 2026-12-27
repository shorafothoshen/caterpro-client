import type { BookingStatus } from "@/lib/types/bookings";
export const BOOKING_STATUS_LABEL: Record<BookingStatus, string> = {
  pending: "Pending", confirmed: "Confirmed", preparation: "Preparation",
  "in-progress": "In Progress", completed: "Completed", rejected: "Rejected", cancelled: "Cancelled",
};
export const BOOKING_STATUS_CLASS: Record<BookingStatus, string> = {
  pending: "bg-amber-100 text-amber-800", confirmed: "bg-blue-100 text-blue-800",
  preparation: "bg-purple-100 text-purple-800", "in-progress": "bg-orange-100 text-orange-800",
  completed: "bg-green-100 text-green-800", rejected: "bg-red-100 text-red-800", cancelled: "bg-red-100 text-red-800",
};
export const STATUS_STEPS: { key: BookingStatus | "paid"; label: string; hint: string }[] = [
  { key: "pending", label: "Pending", hint: "Request received" },
  { key: "confirmed", label: "Confirmed", hint: "Date & menu locked" },
  { key: "preparation", label: "Preparation", hint: "Kitchen is preparing" },
  { key: "in-progress", label: "In Progress", hint: "On the event day" },
  { key: "completed", label: "Completed", hint: "Event finished" },
  { key: "paid", label: "Paid", hint: "Payment settled" },
];

const img = (id: string, w = 1200) => `https://images.unsplash.com/${id}?q=80&w=${w}&auto=format&fit=crop`;

/** Static design photography for hero/about/auth sections (not platform data). */
export const IMAGES = {
  hero: img("photo-1555244162-803834f70033", 1400),
  heroSmall: img("photo-1551024506-0bccd828d307", 800),
  banquet: img("photo-1511795409834-ef04bbd61622", 1400),
  chef: img("photo-1600565193348-f74bd3c7ccdf", 1000),
  table: img("photo-1414235077428-338989a2e8c0", 1200),
  emptyPlate: img("photo-1546833999-b9f581a1996d", 1200),
};
