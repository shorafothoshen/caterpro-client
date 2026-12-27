"use client";
import Image from "next/image";
import Link from "next/link";
import { use, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Download,
  Headset,
  Leaf,
  MapPin,
  ShieldCheck,
  Tag,
  Users,
} from "lucide-react";
import { cancelBooking } from "@/lib/actions/bookings";
import { fetchBookingById, loadBookingById } from "@/lib/api/bookings";
import { fetchPackage } from "@/lib/api/packages";
import { bdt } from "@/lib/formatters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PaymentBadge } from "@/components/dashboard/payment-badge";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { StatusStepper } from "@/components/dashboard/status-stepper";
import { fmtDate } from "@/lib/formatters";
import { useToast } from "@/components/ui/use-toast";
import { PayNowButton } from "@/components/dashboard/pay-now-button";
import { ReviewForm } from "@/components/dashboard/review-form";
import type { Booking } from "@/lib/types/bookings";
import type { MenuItem } from "@/lib/types/packages";

export default function BookingDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { toast } = useToast();
  // undefined = still loading, null = not found / load failed.
  const [booking, setBooking] = useState<Booking | null | undefined>(undefined);
  const [loadError, setLoadError] = useState("");
  const [fetchedMenu, setFetchedMenu] = useState<MenuItem[] | null>(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    let active = true;
    loadBookingById(id)
      .then((result) => {
        if (!active) return;
        if (result.ok && result.data) {
          setBooking(result.data);
          // Menu from the booking snapshot; if the server did not send
          // one, load the package itself for its current menu.
          if (!result.data.packageSnapshot?.menuItems?.length && result.data.packageId) {
            fetchPackage(result.data.packageId)
              .then((pkg) => { if (active) setFetchedMenu(pkg?.menuItems ?? []); })
              .catch(() => { if (active) setFetchedMenu([]); });
          } else {
            setFetchedMenu([]);
          }
        } else if (result.ok) {
          setBooking(null);
        } else {
          setLoadError(result.error);
          setBooking(null);
        }
      })
      .catch(() => {
        if (!active) return;
        setLoadError("Could not load this booking. The server may be unreachable - please try again.");
        setBooking(null);
      });
    return () => {
      active = false;
    };
  }, [id]);

  // Stripe return: ?payment=success&session_id=... verifies on the server
  // and saves the transaction on the backend, then reloads the booking.
  const verifyStarted = useRef(false);
  useEffect(() => {
    if (verifyStarted.current) return;
    const params = new URLSearchParams(window.location.search);
    const payment = params.get("payment");
    const sessionId = params.get("session_id");
    if (payment === "cancelled") {
      verifyStarted.current = true;
      toast({
        title: "Payment cancelled",
        description: "No charge was made. You can pay again from this page.",
        variant: "error",
      });
      window.history.replaceState(null, "", window.location.pathname);
      return;
    }
    if (payment !== "success" || !sessionId) return;
    verifyStarted.current = true;
    fetch("/api/payment/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId }),
    })
      .then(async (res) => {
        const json = (await res.json().catch(() => null)) as {
          ok?: boolean;
          alreadyPaid?: boolean;
          message?: string;
        } | null;
        if (res.ok && json?.ok) {
          toast({
            title: json.alreadyPaid
              ? "Payment already recorded"
              : "Payment successful",
            description: "Your payment is verified and saved. Thank you!",
            variant: "success",
          });
          const real = await fetchBookingById(id).catch(() => null);
          if (real !== null) setBooking(real);
        } else {
          toast({
            title: "Payment verification failed",
            description:
              json?.message ?? "Please contact support with your booking id.",
            variant: "error",
          });
        }
      })
      .catch(() =>
        toast({
          title: "Payment verification failed",
          description:
            "Network error while verifying. Please refresh this page.",
          variant: "error",
        }),
      )
      .finally(() =>
        window.history.replaceState(null, "", window.location.pathname),
      );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (booking === undefined)
    return (
      <p className="py-12 text-center text-sm text-muted-warm">
        Loading booking...
      </p>
    );
  if (!booking)
    return loadError ? (
      <EmptyState
        title="Could not load booking"
        message={loadError}
        action={
          <Button variant="outline" onClick={() => window.location.reload()}>
            Retry
          </Button>
        }
      />
    ) : (
      <EmptyState
        title="Booking not found"
        message="This booking does not exist, or it does not belong to your account."
      />
    );

  const menuItems =
    booking.packageSnapshot?.menuItems?.length
      ? booking.packageSnapshot.menuItems
      : (fetchedMenu ?? []);
  const menuLoading = !booking.packageSnapshot?.menuItems?.length && fetchedMenu === null;
  const status = booking.status;
  const canPay = status === "completed" && booking.paymentStatus !== "paid";

  async function handleCancel() {
    if (!booking || cancelling) return;
    setCancelling(true);
    const updated = await cancelBooking(booking.id).catch(() => null);
    setCancelling(false);
    if (updated === null) {
      toast({
        title: "Could not cancel booking",
        description:
          "The server did not accept the cancellation. Only a pending booking can be cancelled.",
        variant: "error",
      });
      return;
    }
    setBooking(updated);
    toast({
      title: "Booking cancelled",
      description: "Your pending request has been cancelled.",
      variant: "success",
    });
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/dashboard/customer/bookings"
          aria-label="Back to bookings"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-border-warm bg-white hover:border-burgundy"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <p className="flex items-center gap-1.5 text-sm text-muted-warm">
          <Tag className="h-4 w-4" /> Booking #{booking.id}
        </p>
        <span className="ml-auto flex gap-2">
          <StatusBadge status={status} />
          {canPay && (
            <Badge className="bg-amber-100 text-amber-800">
              Awaiting Payment
            </Badge>
          )}
          {booking.paymentStatus === "paid" && <PaymentBadge status="paid" />}
        </span>
      </div>

      <Card className="mt-5 p-6">
        <StatusStepper status={status} paymentStatus={booking.paymentStatus} />
      </Card>

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[1.9fr_1fr]">
        <div className="space-y-6">
          <Card className="p-6">
            <div className="grid gap-6 sm:grid-cols-[240px_1fr]">
              <Image
                src={booking.packageImage}
                alt={booking.packageName}
                width={600}
                height={700}
                className="arch h-72 w-full object-cover"
              />
              <div>
                <Badge className="bg-[#FBEED3] text-burgundy">
                  {booking.category}
                </Badge>
                <h2 className="mt-3 font-heading text-4xl font-semibold text-charcoal">
                  {booking.packageName}
                </h2>
                <p className="mt-1.5 flex items-center gap-2 text-muted-warm">
                  <Building2 className="h-4 w-4 text-burgundy" />{" "}
                  {booking.businessName}
                </p>
                <div className="mt-6 grid grid-cols-2 gap-5 border-t border-border-warm pt-5 lg:grid-cols-4">
                  {[
                    {
                      icon: CalendarDays,
                      label: "Event Date",
                      value: fmtDate(booking.eventDate),
                    },
                    {
                      icon: MapPin,
                      label: "Location",
                      value: booking.location,
                    },
                    {
                      icon: Users,
                      label: "Guests",
                      value: `${booking.guestCount} Guests`,
                    },
                    {
                      icon: Tag,
                      label: "Event Type",
                      value: booking.eventType,
                    },
                  ].map((item) => (
                    <div key={item.label}>
                      <p className="flex items-center gap-1.5 text-xs font-medium text-muted-warm">
                        <item.icon className="h-4 w-4 text-burgundy" />
                        {item.label}
                      </p>
                      <p className="mt-1 text-sm font-semibold leading-snug">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>
                <h3 className="mt-6 text-sm font-bold">Special Instructions</h3>
                <p className="mt-2 rounded-2xl bg-[#FDF1DE] px-4 py-3 text-sm leading-6 text-muted-warm">
                  {booking.specialInstructions || "No special instructions."}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-2xl font-semibold">
                Included Menu
              </h2>
              <span className="flex items-center gap-1.5 text-sm text-muted-warm">
                <Leaf className="h-4 w-4 text-burgundy" /> {menuItems.length}{" "}
                items
              </span>
            </div>
            {menuLoading ? (
              <div className="mt-5 space-y-3" aria-label="Loading menu">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-6 animate-pulse rounded bg-[#F7EAD7]" />
                ))}
              </div>
            ) : menuItems.length === 0 ? (
              <p className="mt-5 text-sm leading-6 text-muted-warm">
                No menu items are listed for this booking yet. The catering
                manager can confirm the menu with you before the event.
              </p>
            ) : null}
            <ul className="mt-5 space-y-4">
              {menuItems.slice(0, 8).map((item) => (
                <li key={item.name} className="flex items-baseline gap-3">
                  <div>
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-xs text-muted-warm">
                      {item.foodCategory}
                    </p>
                  </div>
                  <span className="menu-dots mx-1 flex-1" aria-hidden="true" />
                  <p className="hidden max-w-xs text-right text-sm text-muted-warm sm:block">
                    {item.description}
                  </p>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <Card className="p-6 xl:sticky xl:top-32">
          <h2 className="font-heading text-2xl font-semibold">
            Payment Summary
          </h2>
          <div className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between">
              <span>
                {booking.pricePerPerson} x {booking.guestCount} guests
              </span>
              <span className="font-semibold">{bdt(booking.totalAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span>Service charge</span>
              <span className="font-semibold">BDT 0</span>
            </div>
            <div className="flex items-baseline justify-between border-t border-dashed border-border-warm pt-4">
              <span className="font-heading text-xl">Total</span>
              <span className="font-heading text-[28px] font-semibold text-burgundy">
                {bdt(booking.totalAmount)}
              </span>
            </div>
          </div>
          {canPay ? (
            <>
              <div className="mt-5 rounded-2xl bg-[#FBEED3] px-4 py-3 text-sm">
                <p className="font-semibold text-burgundy">
                  Pending - pay after service
                </p>
                <p className="mt-0.5 text-muted-warm">
                  Your event is completed. Please complete payment to download
                  your invoice.
                </p>
              </div>
              <PayNowButton
                bookingId={booking.id}
                className="mt-4 w-full py-3.5"
              >
                Pay Now · {bdt(booking.totalAmount)}
              </PayNowButton>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-warm">
                <ShieldCheck className="h-4 w-4 text-burgundy" /> Payment is
                available because your event is completed.
              </p>
            </>
          ) : booking.paymentStatus === "paid" ? (
            <div className="mt-5 rounded-2xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-800">
              Payment completed. Thank you!
            </div>
          ) : (
            <div className="mt-5 rounded-2xl bg-[#FDF1DE] px-4 py-3 text-sm text-muted-warm">
              Payment will be available after the catering manager marks this
              event as Completed.
            </div>
          )}
          <Button
            variant="outline"
            className="mt-4 w-full"
            onClick={() =>
              toast({
                title: "Invoice not available yet",
                description:
                  "PDF invoice generation is not built yet. Your payment record is in Payment History.",
                variant: "error",
              })
            }
          >
            <Download className="h-4 w-4" /> Download Invoice
          </Button>
          {status === "completed" && booking.paymentStatus === "paid" && (
            <ReviewForm bookingId={booking.id} />
          )}
          {status === "pending" && (
            <Button
              variant="danger"
              className="mt-3 w-full"
              disabled={cancelling}
              onClick={handleCancel}
            >
              {cancelling ? "Cancelling..." : "Cancel Booking Request"}
            </Button>
          )}
          <div className="mt-6 flex items-center justify-between border-t border-border-warm pt-4 text-sm">
            <span className="flex items-center gap-2 text-muted-warm">
              <Headset className="h-4 w-4 text-burgundy" /> Need help with this
              booking?
            </span>
            <Link
              href="/contact"
              className="font-semibold text-burgundy hover:underline"
            >
              Contact Support
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
