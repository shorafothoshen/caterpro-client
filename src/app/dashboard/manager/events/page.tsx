"use client";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, CalendarDays, MapPin, Users } from "lucide-react";
import { loadManagerBookings } from "@/lib/api/bookings";
import { updateBookingStatusResult } from "@/lib/actions/bookings";
import { cn } from "@/lib/utils";
import { bdt } from "@/lib/formatters";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DataNotice } from "@/components/ui/data-notice";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { StatusStepper } from "@/components/dashboard/status-stepper";
import { fmtDate } from "@/lib/formatters";
import { useToast } from "@/components/ui/use-toast";
import type { Booking, BookingStatus } from "@/lib/types/bookings";

const NEXT: Partial<
  Record<BookingStatus, { status: BookingStatus; label: string }>
> = {
  confirmed: { status: "preparation", label: "Start Preparation" },
  preparation: { status: "in-progress", label: "Start Service" },
  "in-progress": { status: "completed", label: "Mark Completed" },
};
const FILTERS = [
  "all",
  "confirmed",
  "preparation",
  "in-progress",
  "completed",
] as const;

const EVENT_STATUSES: BookingStatus[] = [
  "confirmed",
  "preparation",
  "in-progress",
  "completed",
];

export default function ManagerEventsPage() {
  const { toast } = useToast();
  // null = still loading (skeleton). An empty server list stays empty
  // and shows an empty state, never an error. Advancing an event goes
  // to the server.
  const [events, setEvents] = useState<Booking[] | null>(null);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");

  useEffect(() => {
    let active = true;
    loadManagerBookings()
      .then((result) => {
        if (!active) return;
        if (result.ok) {
          setEvents(
            result.data.filter((b) => EVENT_STATUSES.includes(b.status)),
          );
        } else {
          setEvents([]);
          setError(result.error);
        }
      })
      .catch(() => {
        if (!active) return;
        setEvents([]);
        setError("Could not load your events. Please check the server is running and try again.");
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  function retry() {
    setError("");
    setEvents(null);
    setReloadKey((key) => key + 1);
  }

  const filtered = useMemo(
    () =>
      filter === "all"
        ? (events ?? [])
        : (events ?? []).filter((b) => b.status === filter),
    [events, filter],
  );

  async function advance(booking: Booking) {
    const next = NEXT[booking.status];
    if (!next || busyId !== null) return;
    const previous = events;
    setEvents((list) =>
      (list ?? []).map((b) =>
        b.id === booking.id ? { ...b, status: next.status } : b,
      ),
    );
    setBusyId(booking.id);
    const result = await updateBookingStatusResult(booking.id, next.status);
    setBusyId(null);
    if (!result.ok) {
      setEvents(previous);
      toast({
        title: "Could not update event",
        description: result.error,
        variant: "error",
      });
      return;
    }
    if (result.data)
      setEvents((list) =>
        (list ?? []).map((b) =>
          b.id === booking.id ? (result.data as Booking) : b,
        ),
      );
    toast({
      title:
        next.status === "completed"
          ? "Event completed"
          : "Event status updated",
      description:
        next.status === "completed"
          ? "The customer can now pay the full amount from their dashboard."
          : `${booking.packageName} is now ${next.label.replace("Start ", "").toLowerCase()}.`,
      variant: "success",
    });
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-semibold capitalize transition",
              filter === f
                ? "bg-burgundy text-ivory"
                : "border border-border-warm bg-white hover:border-burgundy",
            )}
          >
            {f === "all" ? "All Events" : f.replace("-", " ")}
          </button>
        ))}
      </div>
      {error && events !== null && events.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1">
            <DataNotice message={error} />
          </div>
          <Button variant="outline" onClick={retry}>
            Retry
          </Button>
        </div>
      )}
      {events === null ? (
        <div className="mt-5 grid gap-5 xl:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-3xl" />
          ))}
        </div>
      ) : error && events.length === 0 ? (
        <div className="mt-5">
          <EmptyState
            title="Could not load your events"
            message={`${error} Your events are safe - please try again in a moment.`}
            action={<Button onClick={retry}>Retry</Button>}
          />
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-5">
          <EmptyState
            title={filter === "all" ? "No events yet" : "No events in this stage"}
            message={
              filter === "all"
                ? "Confirmed events will appear here with their preparation progress."
                : "Events you move to this stage will appear here."
            }
          />
        </div>
      ) : (
        <div className="mt-5 grid gap-5 xl:grid-cols-2">
          {filtered.map((b) => (
            <Card key={b.id} className="p-6">
              <div className="flex gap-4">
                <Image
                  src={b.packageImage}
                  alt=""
                  width={240}
                  height={200}
                  className="arch-sm hidden h-28 w-28 shrink-0 object-cover sm:block"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className="font-heading text-[22px] font-semibold leading-snug">
                        {b.packageName}
                      </h2>
                      <p className="text-sm text-muted-warm">
                        {b.customerName} · {b.eventType}
                      </p>
                    </div>
                    <StatusBadge status={b.status} />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted-warm">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="h-4 w-4 text-burgundy" />
                      {fmtDate(b.eventDate)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-burgundy" />
                      {b.location}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-4 w-4 text-burgundy" />
                      {b.guestCount} guests
                    </span>
                  </div>
                  <p className="mt-2 font-heading text-lg font-semibold text-burgundy">
                    {bdt(b.totalAmount)}
                  </p>
                </div>
              </div>
              <div className="mt-6 border-t border-border-warm pt-5">
                <StatusStepper
                  status={b.status}
                  paymentStatus={b.paymentStatus}
                />
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-muted-warm">
                  {b.status === "completed"
                    ? b.paymentStatus === "paid"
                      ? "Payment received."
                      : "Awaiting customer payment."
                    : "Payment opens after completion."}
                </p>
                {NEXT[b.status] && (
                  <Button disabled={busyId === b.id} onClick={() => advance(b)}>
                    {NEXT[b.status]!.label} <ArrowRight className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
