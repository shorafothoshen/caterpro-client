"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CalendarCheck2, CalendarClock, CheckCircle2, MapPin, Package, Plus, Users, Wallet, Hourglass } from "lucide-react";
import { loadManagerBookings } from "@/lib/api/bookings";
import { loadManagerPackages } from "@/lib/api/packages";
import { loadManagerPayments } from "@/lib/api/payments";
import { monthlyRevenueFromPayments } from "@/lib/formatters";
import { updateBookingStatusResult } from "@/lib/actions/bookings";
import { cn } from "@/lib/utils";
import { bdt } from "@/lib/formatters";
import { DataNotice } from "@/components/ui/data-notice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatCard } from "@/components/dashboard/stat-card";
import { Skeleton } from "@/components/ui/skeleton";
import { ViewAllLink } from "@/components/ui/view-all-link";
import { fmtDate } from "@/lib/formatters";
import { MonthlyBarChart } from "@/components/dashboard/monthly-bar-chart";
import { useToast } from "@/components/ui/use-toast";
import type { Booking, BookingStatus } from "@/lib/types/bookings";
import type { Payment } from "@/lib/types/payments";
import { TableScroll } from "@/components/dashboard/table-scroll";
import { TruncatedText } from "@/components/dashboard/truncated-text";

export default function ManagerDashboardPage() {
  const { toast } = useToast();
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [packageCount, setPackageCount] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([loadManagerBookings(), loadManagerPayments(), loadManagerPackages()]).then(
      ([bookingResult, paymentResult, packageResult]) => {
        if (!active) return;
        setBookings(bookingResult.ok ? bookingResult.data : []);
        setPayments(paymentResult.ok ? paymentResult.data : []);
        setPackageCount(packageResult.ok ? packageResult.data.length : null);
        // An empty server response is not an error - only a failed
        // load (server unreachable or error response) shows a notice.
        if (!bookingResult.ok) setError(bookingResult.error);
        else if (!paymentResult.ok) setError(paymentResult.error);
        else if (!packageResult.ok) setError(packageResult.error);
      }
    ).catch(() => {
      if (!active) return;
      setBookings([]);
      setError("Could not load your dashboard. Please check the server is running and try again.");
    });
    return () => { active = false; };
  }, [reloadKey]);

  function retry() {
    setError("");
    setBookings(null);
    setPayments([]);
    setPackageCount(null);
    setReloadKey((key) => key + 1);
  }

  const loading = bookings === null;
  const all = useMemo(() => bookings ?? [], [bookings]);
  const requests = all.filter((b) => b.status === "pending");
  const upcoming = all
    .filter((b) => ["confirmed", "preparation", "in-progress"].includes(b.status))
    .sort((a, b) => a.eventDate.localeCompare(b.eventDate))
    .slice(0, 4);
  const revenue = payments.filter((pay) => pay.status === "paid").reduce((sum, pay) => sum + pay.amount, 0);
  const awaitingBookings = all.filter((b) => b.status === "completed" && b.paymentStatus !== "paid");
  const awaiting = awaitingBookings.reduce((sum, b) => sum + b.totalAmount, 0);

  async function decide(id: string, status: BookingStatus) {
    const result = await updateBookingStatusResult(id, status);
    if (!result.ok) {
      toast({ title: "Could not update booking", description: result.error, variant: "error" });
      return;
    }
    setBookings((list) => (list ?? []).map((b) => b.id === id ? { ...b, status } : b));
    toast({
      title: status === "confirmed" ? "Booking accepted" : "Booking rejected",
      description: status === "confirmed" ? "The customer can see the confirmed status. No payment is due yet." : "The customer can see the rejected status.",
      variant: "success",
    });
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1"><DataNotice message={error} /></div>
          <Button variant="outline" onClick={retry}>Retry</Button>
        </div>
      )}
      <div className="flex justify-end"><Link href="/dashboard/manager/packages"><Button variant="saffron"><Plus className="h-4 w-4" /> Create New Package</Button></Link></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-3xl" />)
        ) : (
          <>
            <StatCard label="Total Packages" value={packageCount === null ? "-" : String(packageCount)} hint="Packages you manage" icon={<Package className="h-6 w-6" />} />
            <StatCard label="Booking Requests" value={String(requests.length)} hint="Waiting for your decision" icon={<CalendarClock className="h-6 w-6" />} />
            <StatCard label="Confirmed Bookings" value={String(all.filter((b) => ["confirmed", "preparation", "in-progress"].includes(b.status)).length)} hint="Upcoming events" icon={<CalendarCheck2 className="h-6 w-6" />} />
            <StatCard label="Completed Events" value={String(all.filter((b) => b.status === "completed").length)} hint="Events marked completed" icon={<CheckCircle2 className="h-6 w-6" />} />
            <StatCard label="Revenue Received" value={bdt(revenue)} hint="Verified paid payments" icon={<Wallet className="h-6 w-6" />} />
            <StatCard label="Awaiting Payment" value={bdt(awaiting)} hint={`From ${awaitingBookings.length} completed bookings`} icon={<Hourglass className="h-6 w-6" />} />
          </>
        )}
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[1.9fr_1fr]">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between px-5 pb-2 pt-5"><h2 className="font-heading text-2xl font-semibold">New Booking Requests</h2><ViewAllLink href="/dashboard/manager/bookings" /></div>
          <TableScroll label="New booking requests table"><table className="w-full min-w-[760px] text-left text-sm">
            <thead><tr className="border-b border-border-warm bg-ivory/70 text-xs font-bold tracking-wide text-muted-warm">
              <th className="px-5 py-3.5">CUSTOMER</th><th className="px-3 py-3.5">EVENT TYPE</th><th className="px-3 py-3.5">DATE</th>
              <th className="px-3 py-3.5">GUESTS</th><th className="px-3 py-3.5">AMOUNT</th><th className="px-5 py-3.5">ACTION</th></tr></thead>
            <tbody>
              {requests.map((b) => (
                <tr key={b.id} className="border-b border-border-warm/70 last:border-0 hover:bg-ivory/60">
                  <td className="px-5 py-4"><div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-burgundy font-heading font-semibold text-ivory">{(b.customerName || "C").split(" ").map((w) => w[0]).join("")}</span>
                    <div className="min-w-0"><TruncatedText text={b.customerName} className="font-semibold" /><TruncatedText text={b.customerEmail} className="text-xs text-muted-warm" /></div></div></td>
                  <td className="px-3 py-4"><TruncatedText text={b.eventType} className="font-medium" /><TruncatedText text={b.packageName} className="text-xs text-muted-warm" /></td>
                  <td className="whitespace-nowrap px-3 py-4">{fmtDate(b.eventDate)}</td>
                  <td className="whitespace-nowrap px-3 py-4"><span className="inline-flex items-center gap-1.5"><Users className="h-4 w-4 text-muted-warm" />{b.guestCount} guests</span></td>
                  <td className="whitespace-nowrap px-3 py-4 font-semibold">{bdt(b.totalAmount)}</td>
                  <td className="whitespace-nowrap px-5 py-4"><div className="flex gap-2">
                    <Button className="px-4 py-2" onClick={() => { void decide(b.id, "confirmed"); }}>Accept</Button>
                    <Button variant="outline" className="px-4 py-2" onClick={() => { void decide(b.id, "rejected"); }}>Reject</Button>
                  </div></td>
                </tr>
              ))}
              {loading && <tr><td colSpan={6} className="px-5 py-6"><div className="space-y-3"><Skeleton className="h-10 w-full rounded-2xl" /><Skeleton className="h-10 w-full rounded-2xl" /><Skeleton className="h-10 w-2/3 rounded-2xl" /></div></td></tr>}
              {!loading && requests.length === 0 && <tr><td colSpan={6} className="px-5 py-12 text-center text-muted-warm">{error ? "Booking requests could not be loaded - please retry above." : "No new booking requests yet. You are all caught up."}</td></tr>}
            </tbody></table></TableScroll>
        </Card>
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="font-heading text-2xl font-semibold">Monthly Revenue</h2><p className="text-sm text-muted-warm">Last 6 months</p>
            <div className="mt-3">{loading ? <Skeleton className="h-56 w-full rounded-2xl" /> : <MonthlyBarChart metric="revenue" data={monthlyRevenueFromPayments(payments)} />}</div>
            {loading ? <Skeleton className="mt-3 h-4 w-32" /> : <p className="mt-2 flex items-center gap-2 text-xs text-muted-warm"><span className="h-2.5 w-2.5 rounded-full bg-saffron" /> Total: {bdt(revenue)}</p>}
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between"><h2 className="font-heading text-2xl font-semibold">Upcoming Events</h2><ViewAllLink href="/dashboard/manager/events" /></div>
            <ul className="mt-4 space-y-4">
              {upcoming.map((b) => {
                const d = new Date(`${b.eventDate}T00:00:00`);
                return <li key={b.id} className="flex items-center gap-3">
                  <span className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-burgundy text-ivory">
                    <strong className="font-heading text-lg leading-none">{d.getDate()}</strong>
                    <span className="text-[10px] font-bold tracking-wider">{d.toLocaleString("en", { month: "short" }).toUpperCase()}</span>
                  </span>
                  <div className="min-w-0 flex-1"><TruncatedText text={b.packageName} className="max-w-full font-semibold" />
                    <p className="flex items-center gap-2 text-xs text-muted-warm"><span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{b.location.split(",")[0]}</span><span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" />{b.guestCount} guests</span></p></div>
                  <Badge className={cn("bg-[#FBEED3] text-burgundy")}>{b.eventType}</Badge>
                </li>;
              })}
              {loading && <li className="space-y-3"><Skeleton className="h-14 w-full rounded-2xl" /><Skeleton className="h-14 w-4/5 rounded-2xl" /></li>}
              {!loading && upcoming.length === 0 && <li className="text-sm leading-6 text-muted-warm">{error ? "Upcoming events could not be loaded - please retry above." : "No upcoming events yet. Confirmed bookings will appear here."}</li>}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
