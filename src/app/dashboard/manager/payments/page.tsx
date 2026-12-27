"use client";
import { useEffect, useState } from "react";
import { CheckCircle2, Hourglass, Wallet } from "lucide-react";
import { loadManagerBookings } from "@/lib/api/bookings";
import { loadManagerPayments } from "@/lib/api/payments";
import { monthlyRevenueFromPayments } from "@/lib/formatters";
import { bdt } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { DataNotice } from "@/components/ui/data-notice";
import { StatCard } from "@/components/dashboard/stat-card";
import { BookingsTable } from "@/components/dashboard/bookings-table";
import { PaymentsTable } from "@/components/dashboard/payments-table";
import { MonthlyBarChart } from "@/components/dashboard/monthly-bar-chart";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import type { Booking } from "@/lib/types/bookings";
import type { Payment } from "@/lib/types/payments";

export default function ManagerPaymentsPage() {
  const [payments, setPayments] = useState<Payment[] | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([loadManagerPayments(), loadManagerBookings()])
      .then(([paymentResult, bookingResult]) => {
        if (!active) return;
        setPayments(paymentResult.ok ? paymentResult.data : []);
        setBookings(bookingResult.ok ? bookingResult.data : []);
        // An empty server response is not an error - only a failed
        // load (server unreachable or error response) shows a notice.
        if (!paymentResult.ok) setError(paymentResult.error);
        else if (!bookingResult.ok) setError(bookingResult.error);
      })
      .catch(() => {
        if (!active) return;
        setPayments([]);
        setError("Could not load your payments. Please check the server is running and try again.");
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  function retry() {
    setError("");
    setPayments(null);
    setBookings([]);
    setReloadKey((key) => key + 1);
  }

  const loading = payments === null;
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
      {error && (
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1"><DataNotice message={error} /></div>
          <Button variant="outline" onClick={retry}>Retry</Button>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-3xl" />)
        ) : (
          <>
            <StatCard
              label="Total Revenue Received"
              value={bdt(received)}
              hint="Verified gateway payments only"
              icon={<Wallet className="h-6 w-6" />}
            />
            <StatCard
              label="Successful Transactions"
              value={String(successful)}
              hint={`${bdt(received)} in paid records`}
              icon={<CheckCircle2 className="h-6 w-6" />}
            />
            <StatCard
              label="Awaiting Payment"
              value={bdt(awaiting.reduce((sum, b) => sum + b.totalAmount, 0))}
              hint={`${awaiting.length} completed bookings`}
              icon={<Hourglass className="h-6 w-6" />}
            />
          </>
        )}
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[1.9fr_1fr]">
        <Card className="overflow-hidden">
          <h2 className="px-5 pb-2 pt-5 font-heading text-2xl font-semibold">
            Payment Records
          </h2>
          {loading ? (
            <div className="space-y-3 px-5 py-6">
              <Skeleton className="h-10 w-full rounded-2xl" />
              <Skeleton className="h-10 w-full rounded-2xl" />
              <Skeleton className="h-10 w-2/3 rounded-2xl" />
            </div>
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
            {loading ? (
              <Skeleton className="h-56 w-full rounded-2xl" />
            ) : (
              <MonthlyBarChart
                metric="revenue"
                data={monthlyRevenueFromPayments(all)}
              />
            )}
          </div>
        </Card>
      </div>
      <Card className="overflow-hidden">
        <h2 className="px-5 pb-2 pt-5 font-heading text-2xl font-semibold">
          Completed Events Awaiting Payment
        </h2>
        {loading ? (
          <div className="space-y-3 px-5 py-6">
            <Skeleton className="h-10 w-full rounded-2xl" />
            <Skeleton className="h-10 w-2/3 rounded-2xl" />
          </div>
        ) : awaiting.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-muted-warm">
            No completed events are awaiting payment.
          </p>
        ) : (
          <BookingsTable bookings={awaiting} showCustomer showPayNow={false} />
        )}
      </Card>
    </div>
  );
}
