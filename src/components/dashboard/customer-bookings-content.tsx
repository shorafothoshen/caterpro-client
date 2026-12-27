"use client";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { loadMyBookings } from "@/lib/api/bookings";
import { loadMyPayments } from "@/lib/api/payments";
import { useSession } from "@/lib/auth-client";
import { demoBookings, demoPayments } from "@/lib/demo-data";
import { cn, demoMode } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { DataNotice } from "@/components/ui/data-notice";
import { BookingsTable } from "@/components/dashboard/bookings-table";
import { PaymentsTable } from "@/components/dashboard/payments-table";
import type { Booking, BookingStatus } from "@/lib/types/bookings";
import type { Payment } from "@/lib/types/payments";

const FILTERS: { label: string; value: BookingStatus | "all" | "payments" }[] = [
  { label: "All Bookings", value: "all" }, { label: "Pending", value: "pending" }, { label: "Confirmed", value: "confirmed" },
  { label: "In Progress", value: "in-progress" }, { label: "Completed", value: "completed" }, { label: "Payment History", value: "payments" },
];

export function CustomerBookingsContent() {
  const { data: session, isPending } = useSession();
  const userId = session?.user?.id;
  const tabParam = useSearchParams().get("tab");
  // Sidebar links use ?tab=payments / ?tab=all. The tab param decides
  // the filter; clicking a filter chip overrides it until the tab
  // param changes again.
  const tabFilter = tabParam === "payments" ? "payments" : "all";
  const [manual, setManual] = useState<{ tab: string | null; value: (typeof FILTERS)[number]["value"] } | null>(null);
  const filter = manual && manual.tab === tabParam ? manual.value : tabFilter;
  const setFilter = (value: (typeof FILTERS)[number]["value"]) => setManual({ tab: tabParam, value });
  // null = still loading. A real empty list stays empty; demo rows are used
  // only when the API could not be reached (or no login) and demo mode is on.
  const [mine, setMine] = useState<Booking[] | null>(null);
  const [payments, setPayments] = useState<Payment[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isPending) return;
    let active = true;
    const demoBookingsFallback = () => demoBookings.filter((b) => b.customerName === "Shorafot Hossain");
    const demoPaymentsFallback = () => demoPayments.filter((pay) => pay.customerName === "Shorafot Hossain");
    Promise.all([
      loadMyBookings(),
      userId ? loadMyPayments(userId) : Promise.resolve(null),
    ]).then(([bookingResult, paymentResult]) => {
      if (!active) return;
      if (bookingResult.ok) {
        setMine(bookingResult.data);
        if (paymentResult?.ok) setPayments(paymentResult.data);
        else if (paymentResult && paymentResult.fallback && demoMode()) setPayments(demoPaymentsFallback());
        else { setPayments([]); if (paymentResult) setError(paymentResult.error); }
      } else if (bookingResult.fallback && demoMode()) {
        setMine(demoBookingsFallback());
        setPayments(demoPaymentsFallback());
      } else {
        setMine([]);
        setPayments([]);
        setError(bookingResult.error);
      }
    }).catch(() => {
      if (!active) return;
      if (demoMode()) { setMine(demoBookingsFallback()); setPayments(demoPaymentsFallback()); }
      else { setMine([]); setPayments([]); setError("Could not load your bookings. Please try again."); }
    });
    return () => { active = false; };
  }, [isPending, userId]);

  const filtered = useMemo(
    () => (mine === null || filter === "all" || filter === "payments" ? (mine ?? []) : mine.filter((b) => b.status === filter)),
    [filter, mine],
  );
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button key={f.value} onClick={() => setFilter(f.value)} className={cn("rounded-full px-4 py-2 text-sm font-semibold transition", filter === f.value ? "bg-burgundy text-ivory" : "border border-border-warm bg-white hover:border-burgundy")}>{f.label}</button>
        ))}
      </div>
      {error && <div className="mt-5"><DataNotice message={error} /></div>}
      <Card className="mt-5 overflow-hidden">
        <h2 className="px-5 pb-2 pt-5 font-heading text-2xl font-semibold">{filter === "payments" ? "Payment History" : "My Bookings"}</h2>
        {filter === "payments"
          ? payments === null
            ? <p className="px-5 py-12 text-center text-sm text-muted-warm">Loading your payment history...</p>
            : <PaymentsTable payments={payments} />
          : mine === null
            ? <p className="px-5 py-12 text-center text-sm text-muted-warm">Loading your bookings...</p>
            : <BookingsTable bookings={filtered} detailsBase="/dashboard/customer/bookings" />}
      </Card>
      <p className="mt-4 text-sm text-muted-warm">Pay Now appears only after the catering manager marks your event as Completed.</p>
    </div>
  );
}
