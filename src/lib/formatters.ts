import type { Booking } from "@/lib/types/bookings";
import type { AdminStats, MonthlyPoint, StatusSlice } from "@/lib/types/home";
import type { Payment } from "@/lib/types/payments";

// Display formatters shared between pages and dashboard tables.

export const bdt = (n: number) => `BDT ${n.toLocaleString("en-IN")}`;

/* Format an ISO date for dashboard tables. */
export const fmtDate = (iso: string) => {
  if (!iso) return "-";
  const date = new Date(iso.length > 10 ? iso : `${iso}T00:00:00`);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

// Chart series helpers (computed from real rows, last 6 months)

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

/** Bookings per month from real booking rows (created date, or the
 * event date when no created date is present). */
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
