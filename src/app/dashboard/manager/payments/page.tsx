"use client";
import { useEffect, useState } from "react";
import { CheckCircle2, Hourglass, Wallet } from "lucide-react";
import { demoBookings, demoPayments, monthlyBookings } from "@/lib/demo-data";
import { loadManagerBookings } from "@/lib/api/bookings";
import { loadManagerPayments } from "@/lib/api/payments";
import { monthlyRevenueFromPayments } from "@/lib/formatters";
import { demoMode } from "@/lib/utils";
import { bdt } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { DataNotice } from "@/components/ui/data-notice";
import { StatCard } from "@/components/dashboard/stat-card";
import { BookingsTable } from "@/components/dashboard/bookings-table";
import { PaymentsTable } from "@/components/dashboard/payments-table";
import { MonthlyBarChart } from "@/components/dashboard/monthly-bar-chart";
import type { Booking } from "@/lib/types/bookings";
import type { Payment } from "@/lib/types/payments";

export default function ManagerPaymentsPage() {
  const [payments, setPayments] = useState<Payment[] | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [source, setSource] = useState<"loading" | "real" | "demo">("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([loadManagerPayments(), loadManagerBookings()])
      .then(([paymentResult, bookingResult]) => {
        if (!active) return;
        if (paymentResult.ok) {
          setPayments(paymentResult.data);
          setBookings(bookingResult.ok ? bookingResult.data : []);
          setSource("real");
          if (!bookingResult.ok) setError(bookingResult.error);
        } else if (paymentResult.fallback && demoMode()) {
          setPayments(demoPayments);
          setBookings(demoBookings);
          setSource("demo");
        } else {
          setPayments([]);
          setSource("real");
          setError(paymentResult.error);
        }
      })
      .catch(() => {
        if (!active) return;
        if (demoMode()) {
          setPayments(demoPayments);
          setBookings(demoBookings);
          setSource("demo");
        } else {
          setPayments([]);
          setSource("real");
          setError("Could not load your payments. Please try again.");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const demo = source === "demo";
  const loading = source === "loading";
  const all = payments ?? [];
  const received = all
    .filter((pay) => pay.status === "paid")
    .reduce((sum, pay) => sum + pay.amount, 0);
  const successful = all.filter((pay) => pay.status === "paid").length;
  const awaiting = bookings.filter(
    (b) => b.status === "completed" && b.paymentStatus !== "paid",
  );

  return (
    <div className="space-y-6">
      {error && <DataNotice message={error} />}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Revenue Received"
          value={loading ? "..." : bdt(demo ? 845000 : received)}
          hint="Verified gateway payments only"
          icon={<Wallet className="h-6 w-6" />}
        />
        <StatCard
          label="Successful Transactions"
          value={loading ? "..." : demo ? "25" : String(successful)}
          hint={`${bdt(received)} in ${demo ? "recent" : "paid"} records`}
          icon={<CheckCircle2 className="h-6 w-6" />}
        />
        <StatCard
          label="Awaiting Payment"
          value={
            loading
              ? "..."
              : bdt(awaiting.reduce((sum, b) => sum + b.totalAmount, 0))
          }
          hint={`${awaiting.length} completed bookings`}
          icon={<Hourglass className="h-6 w-6" />}
        />
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[1.9fr_1fr]">
        <Card className="overflow-hidden">
          <h2 className="px-5 pb-2 pt-5 font-heading text-2xl font-semibold">
            Payment Records
          </h2>
          {loading ? (
            <p className="px-5 py-12 text-center text-sm text-muted-warm">
              Loading payment records...
            </p>
          ) : (
            <PaymentsTable payments={all} />
          )}
          <p className="px-5 py-4 text-xs text-muted-warm">
            Managers cannot mark a booking as Paid manually. Payment status
            changes only after backend gateway verification.
          </p>
        </Card>
        <Card className="p-6">
          <h2 className="font-heading text-2xl font-semibold">
            Monthly Revenue
          </h2>
          <p className="text-sm text-muted-warm">Last 6 months</p>
          <div className="mt-3">
            <MonthlyBarChart
              metric="revenue"
              data={demo ? monthlyBookings : monthlyRevenueFromPayments(all)}
            />
          </div>
        </Card>
      </div>
      <Card className="overflow-hidden">
        <h2 className="px-5 pb-2 pt-5 font-heading text-2xl font-semibold">
          Completed Events Awaiting Payment
        </h2>
        <BookingsTable bookings={awaiting} showCustomer showPayNow={false} />
      </Card>
    </div>
  );
}
