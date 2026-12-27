"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CalendarCheck2, CalendarClock, CheckCircle2, Clock3, Wallet } from "lucide-react";
import { demoBookings, demoPayments, monthlyBookings } from "@/lib/demo-data";
import { loadMyBookings } from "@/lib/api/bookings";
import { loadMyPayments } from "@/lib/api/payments";
import { monthlyBookingsFromBookings } from "@/lib/formatters";
import { useSession } from "@/lib/auth-client";
import { demoMode } from "@/lib/utils";
import { bdt } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { DataNotice } from "@/components/ui/data-notice";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusStepper } from "@/components/dashboard/status-stepper";
import { ViewAllLink } from "@/components/ui/view-all-link";
import { BookingsTable } from "@/components/dashboard/bookings-table";
import { MonthlyBarChart } from "@/components/dashboard/monthly-bar-chart";
import type { Booking } from "@/lib/types/bookings";
import type { Payment } from "@/lib/types/payments";

export default function CustomerDashboardPage() {
  const { data: session, isPending } = useSession();
  const userId = session?.user?.id;
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [source, setSource] = useState<"loading" | "real" | "demo">("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    if (isPending) return;
    let active = true;
    const demoFallback = () => {
      setBookings(demoBookings.filter((b) => b.customerName === "Shorafot Hossain"));
      setPayments(demoPayments.filter((pay) => pay.customerName === "Shorafot Hossain"));
      setSource("demo");
    };
    Promise.all([
      loadMyBookings(),
      userId ? loadMyPayments(userId) : Promise.resolve(null),
    ]).then(([bookingResult, paymentResult]) => {
      if (!active) return;
      if (bookingResult.ok) {
        setBookings(bookingResult.data);
        setPayments(paymentResult?.ok ? paymentResult.data : []);
        setSource("real");
        if (paymentResult && !paymentResult.ok) setError(paymentResult.error);
      } else if (bookingResult.fallback && demoMode()) {
        demoFallback();
      } else {
        setBookings([]);
        setSource("real");
        setError(bookingResult.error);
      }
    }).catch(() => {
      if (!active) return;
      if (demoMode()) demoFallback();
      else { setBookings([]); setSource("real"); setError("Could not load your dashboard. Please try again."); }
    });
    return () => { active = false; };
  }, [isPending, userId]);

  const demo = source === "demo";
  const loading = source === "loading";
  const mine = useMemo(() => bookings ?? [], [bookings]);
  const paid = payments.filter((pay) => pay.status === "paid").reduce((sum, pay) => sum + pay.amount, 0);
  const progressBooking =
    mine.find((b) => b.status === "preparation") ??
    mine.find((b) => ["confirmed", "in-progress", "pending"].includes(b.status)) ??
    mine[0];
  const thisMonth = mine.filter((b) => {
    const date = new Date(b.createdAt || b.eventDate);
    const now = new Date();
    return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
  }).length;
  const value = (real: string, demoValue: string) => (loading ? "..." : demo ? demoValue : real);

  return (
    <div className="space-y-6">
      {error && <DataNotice message={error} />}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total Bookings" value={value(String(mine.length), "12")} hint={demo ? "2 this month" : `${thisMonth} this month`} icon={<CalendarClock className="h-6 w-6" />} />
        <StatCard label="Pending Requests" value={value(String(mine.filter((b) => b.status === "pending").length), "2")} hint="Awaiting confirmation" icon={<Clock3 className="h-6 w-6" />} />
        <StatCard label="Confirmed Bookings" value={value(String(mine.filter((b) => ["confirmed", "preparation", "in-progress"].includes(b.status)).length), "4")} hint="Upcoming events" icon={<CalendarCheck2 className="h-6 w-6" />} />
        <StatCard label="Completed Events" value={value(String(mine.filter((b) => b.status === "completed").length), "5")} hint={demo ? "Great memories!" : "Events marked completed"} icon={<CheckCircle2 className="h-6 w-6" />} />
        <StatCard label="Total Amount Paid" value={value(bdt(paid), bdt(paid || 185000))} hint={demo ? "12% vs last year" : "Verified paid payments"} icon={<Wallet className="h-6 w-6" />} />
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[1.9fr_1fr]">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between px-5 pb-2 pt-5">
            <h2 className="font-heading text-2xl font-semibold">Recent Bookings</h2>
            <ViewAllLink href="/dashboard/customer/bookings" />
          </div>
          {loading
            ? <p className="px-5 py-12 text-center text-sm text-muted-warm">Loading your bookings...</p>
            : <BookingsTable bookings={mine.slice(0, 5)} detailsBase="/dashboard/customer/bookings" />}
        </Card>
        <div className="space-y-6">
          <Card className="p-6">
            <div className="flex items-start justify-between gap-3">
              <div><h2 className="font-heading text-2xl font-semibold">Booking Progress</h2>
              <p className="mt-1 text-sm text-muted-warm">{progressBooking ? `${progressBooking.packageName} · ${progressBooking.eventDate}` : "No booking selected yet"}</p></div>
              {progressBooking && <Link href={`/dashboard/customer/bookings/${progressBooking.id}`} className="text-sm font-semibold text-burgundy hover:underline">Details</Link>}
            </div>
            {progressBooking ? (
              <div className="mt-4"><StatusStepper vertical status={progressBooking.status} paymentStatus={progressBooking.paymentStatus} /></div>
            ) : (
              <p className="mt-4 text-sm leading-6 text-muted-warm">
                {loading ? "Loading your booking progress..." : <>You have no bookings yet. <Link href="/packages" className="font-semibold text-burgundy hover:underline">Explore packages</Link> to plan your first event.</>}
              </p>
            )}
          </Card>
          <Card className="p-6">
            <h2 className="font-heading text-2xl font-semibold">Monthly Bookings</h2>
            <p className="text-sm text-muted-warm">Last 6 months</p>
            <div className="mt-3"><MonthlyBarChart metric="bookings" data={demo ? monthlyBookings : monthlyBookingsFromBookings(mine)} /></div>
            <p className="mt-2 flex items-center gap-2 text-xs text-muted-warm"><span className="h-2.5 w-2.5 rounded-full bg-saffron" /> This month: {demo ? 3 : thisMonth} bookings</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
