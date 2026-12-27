"use client";
import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { loadAdminBookings } from "@/lib/api/bookings";
import { DataNotice } from "@/components/ui/data-notice";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { BookingsTable } from "@/components/dashboard/bookings-table";
import type { Booking, BookingStatus, PaymentStatus } from "@/lib/types/bookings";

const STATUS_FILTERS: { label: string; value: BookingStatus | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Preparation", value: "preparation" },
  { label: "In Progress", value: "in-progress" },
  { label: "Completed", value: "completed" },
];

export default function AdminBookingsPage() {
  const [status, setStatus] =
    useState<(typeof STATUS_FILTERS)[number]["value"]>("all");
  const [payment, setPayment] = useState<PaymentStatus | "all">("all");
  const [search, setSearch] = useState("");
  // null = still loading. A real empty list stays empty and shows the
  // table empty state; only a failed load shows an error.
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    loadAdminBookings()
      .then((result) => {
        if (!active) return;
        if (result.ok) setBookings(result.data);
        else {
          setBookings([]);
          setError(result.error);
        }
      })
      .catch(() => {
        if (active) {
          setBookings([]);
          setError("Could not load bookings. The server may be unreachable - please try again.");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(
    () =>
      (bookings ?? []).filter(
        (b) =>
          (status === "all" || b.status === status) &&
          (payment === "all" || b.paymentStatus === payment) &&
          (b.customerName.toLowerCase().includes(search.toLowerCase()) ||
            b.packageName.toLowerCase().includes(search.toLowerCase()) ||
            b.businessName.toLowerCase().includes(search.toLowerCase())),
      ),
    [bookings, status, payment, search],
  );

  return (
    <div>
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setStatus(f.value)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold transition",
                status === f.value
                  ? "bg-burgundy text-ivory"
                  : "border border-border-warm bg-white hover:border-burgundy",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="flex gap-3">
          <Select
            value={payment}
            onChange={(e) =>
              setPayment(e.target.value as PaymentStatus | "all")
            }
            className="w-44 rounded-full"
            aria-label="Filter by payment status"
          >
            <option value="all">All payments</option>
            <option value="pending">Payment pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
          </Select>
          <div className="relative flex-1 xl:w-72">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-warm" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer, package, business..."
              className="rounded-full pl-10"
              aria-label="Search bookings"
            />
          </div>
        </div>
      </div>
      {error && (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <div className="flex-1"><DataNotice message={error} /></div>
          <button onClick={() => window.location.reload()} className="rounded-full border border-border-warm bg-white px-4 py-2 text-sm font-semibold text-burgundy hover:border-burgundy">Retry</button>
        </div>
      )}
      <Card className="mt-5 overflow-hidden">
        <h2 className="px-5 pb-2 pt-5 font-heading text-2xl font-semibold">
          All Bookings{" "}
          <span className="text-base font-normal text-muted-warm">
            ({filtered.length})
          </span>
        </h2>
        {bookings === null ? (
          <p className="px-5 py-12 text-center text-sm text-muted-warm">
            Loading bookings...
          </p>
        ) : (
          <BookingsTable bookings={filtered} showCustomer showPayNow={false} />
        )}
      </Card>
      <p className="mt-4 text-sm text-muted-warm">
        Admins monitor bookings and payments. Only the catering manager changes
        booking status, and only verified gateway payment marks a booking as
        Paid.
      </p>
    </div>
  );
}
