"use client";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { loadManagerBookings } from "@/lib/api/bookings";
import { updateBookingStatusResult } from "@/lib/actions/bookings";
import { DataNotice } from "@/components/ui/data-notice";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { BookingsTable } from "@/components/dashboard/bookings-table";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/use-toast";
import type { Booking, BookingStatus } from "@/lib/types/bookings";

const FILTERS: { label: string; value: BookingStatus | "all" }[] = [
  { label: "All Requests", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Preparation", value: "preparation" },
  { label: "Completed", value: "completed" },
];

export default function ManagerBookingsPage() {
  const { toast } = useToast();
  // null = still loading (skeleton). An empty server list stays empty
  // and shows an empty state, never an error. Decisions go to the server.
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [filter, setFilter] =
    useState<(typeof FILTERS)[number]["value"]>("all");
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");

  useEffect(() => {
    let active = true;
    loadManagerBookings()
      .then((result) => {
        if (!active) return;
        if (result.ok) {
          setBookings(result.data);
        } else {
          setBookings([]);
          setError(result.error);
        }
      })
      .catch(() => {
        if (!active) return;
        setBookings([]);
        setError("Could not load booking requests. Please check the server is running and try again.");
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  function retry() {
    setError("");
    setBookings(null);
    setReloadKey((key) => key + 1);
  }

  const filtered = useMemo(
    () =>
      (bookings ?? []).filter(
        (b) =>
          (filter === "all" || b.status === filter) &&
          (b.customerName.toLowerCase().includes(search.toLowerCase()) ||
            b.packageName.toLowerCase().includes(search.toLowerCase())),
      ),
    [bookings, filter, search],
  );
  const pending = filtered.filter((b) => b.status === "pending");

  async function decide(id: string, status: BookingStatus) {
    if (busyId !== null) return;
    const previous = bookings;
    setBookings((list) =>
      (list ?? []).map((b) => (b.id === id ? { ...b, status } : b)),
    );
    setBusyId(id);
    const result = await updateBookingStatusResult(id, status);
    setBusyId(null);
    if (!result.ok) {
      setBookings(previous);
      toast({
        title: "Could not update booking",
        description: result.error,
        variant: "error",
      });
      return;
    }
    if (result.data)
      setBookings((list) =>
        (list ?? []).map((b) => (b.id === id ? (result.data as Booking) : b)),
      );
    toast({
      title: status === "confirmed" ? "Booking accepted" : "Booking rejected",
      description:
        "The customer can see the new status in their dashboard. Package price cannot be changed per booking.",
      variant: "success",
    });
  }

  return (
    <div>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold transition",
                filter === f.value
                  ? "bg-burgundy text-ivory"
                  : "border border-border-warm bg-white hover:border-burgundy",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="relative lg:w-72">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-warm" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer or package..."
            className="rounded-full pl-10"
            aria-label="Search bookings"
          />
        </div>
      </div>

      {pending.length > 0 && (filter === "all" || filter === "pending") && (
        <Card className="mt-5 p-5">
          <h2 className="font-heading text-2xl font-semibold">
            Waiting for your decision
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {pending.map((b) => (
              <div
                key={b.id}
                className="rounded-3xl border border-border-warm bg-ivory/70 p-5"
              >
                <p className="font-heading text-lg font-semibold">
                  {b.customerName}
                </p>
                <p className="mt-0.5 text-sm text-muted-warm">
                  {b.packageName} · {b.eventType}
                </p>
                <p className="mt-2 text-sm">
                  {b.eventDate} · {b.guestCount} guests · {b.location}
                </p>
                <p className="mt-1 text-sm font-semibold text-burgundy">
                  BDT {b.totalAmount.toLocaleString("en-IN")} total
                </p>
                <div className="mt-4 flex gap-2">
                  <Button
                    className="flex-1 py-2"
                    disabled={busyId === b.id}
                    onClick={() => decide(b.id, "confirmed")}
                  >
                    Accept
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 py-2"
                    disabled={busyId === b.id}
                    onClick={() => decide(b.id, "rejected")}
                  >
                    Reject
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {error && bookings !== null && bookings.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1">
            <DataNotice message={error} />
          </div>
          <Button variant="outline" onClick={retry}>
            Retry
          </Button>
        </div>
      )}
      <Card className="mt-5 overflow-hidden">
        <h2 className="px-5 pb-2 pt-5 font-heading text-2xl font-semibold">
          Booking Requests
        </h2>
        {bookings === null ? (
          <div className="space-y-3 px-5 py-6">
            <Skeleton className="h-10 w-full rounded-2xl" />
            <Skeleton className="h-10 w-full rounded-2xl" />
            <Skeleton className="h-10 w-2/3 rounded-2xl" />
          </div>
        ) : error && bookings.length === 0 ? (
          <div className="p-5">
            <EmptyState
              title="Could not load booking requests"
              message={`${error} Your requests are safe - please try again in a moment.`}
              action={<Button onClick={retry}>Retry</Button>}
            />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-5">
            <EmptyState
              title={
                search || filter !== "all"
                  ? "No bookings match your view"
                  : "No booking requests yet"
              }
              message={
                search || filter !== "all"
                  ? "Try a different search or filter to see other bookings."
                  : "When customers book your packages, their requests will appear here for your decision."
              }
            />
          </div>
        ) : (
          <BookingsTable bookings={filtered} showCustomer showPayNow={false} />
        )}
      </Card>
    </div>
  );
}
