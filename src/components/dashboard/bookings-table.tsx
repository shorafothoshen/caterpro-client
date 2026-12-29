"use client";
import Image from "next/image";
import Link from "next/link";
import { CalendarDays, MoreHorizontal, Users } from "lucide-react";
import { bdt } from "@/lib/formatters";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { PayNowButton } from "@/components/dashboard/pay-now-button";
import { TableScroll } from "@/components/dashboard/table-scroll";
import { TruncatedText } from "@/components/dashboard/truncated-text";
import type { Booking } from "@/lib/types/bookings";
import { fmtDate } from "@/lib/formatters";
export function BookingsTable({ bookings, showCustomer = false, detailsBase, showPayNow = true }: { bookings: Booking[]; showCustomer?: boolean; detailsBase?: string; showPayNow?: boolean }) {
  return (
    <TableScroll label="Bookings table">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead><tr className="border-b border-border-warm bg-ivory/70 text-xs font-bold tracking-wide text-muted-warm">
          <th className="px-5 py-3.5">{showCustomer ? "CUSTOMER / PACKAGE" : "PACKAGE"}</th><th className="px-3 py-3.5">EVENT DATE</th>
          <th className="px-3 py-3.5">GUESTS</th><th className="px-3 py-3.5">TOTAL AMOUNT</th><th className="px-3 py-3.5">STATUS</th><th className="px-5 py-3.5"><span className="sr-only">Action</span></th>
        </tr></thead>
        <tbody>
          {bookings.map((b) => (
            <tr key={b.id} className="border-b border-border-warm/70 last:border-0 hover:bg-ivory/60">
              <td className="px-5 py-4"><div className="flex items-center gap-3">
                <Image src={b.packageImage} alt="" width={120} height={90} className="h-14 w-[72px] shrink-0 rounded-2xl object-cover" />
                <div className="min-w-0"><TruncatedText text={showCustomer ? b.customerName : b.packageName} className="font-semibold" />
                <TruncatedText text={`${showCustomer ? `${b.packageName} · ` : ""}${b.eventType} · ${b.location}`} className="text-xs text-muted-warm" /></div>
              </div></td>
              <td className="whitespace-nowrap px-3 py-4"><span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4 text-muted-warm" />{fmtDate(b.eventDate)}</span></td>
              <td className="whitespace-nowrap px-3 py-4"><span className="inline-flex items-center gap-1.5"><Users className="h-4 w-4 text-muted-warm" />{b.guestCount} guests</span></td>
              <td className="whitespace-nowrap px-3 py-4 font-semibold">{bdt(b.totalAmount)}</td>
              <td className="whitespace-nowrap px-3 py-4"><StatusBadge status={b.status} /></td>
              <td className="whitespace-nowrap px-5 py-4 text-right">
                {showPayNow && b.status === "completed" && b.paymentStatus !== "paid" ? (
                  <PayNowButton bookingId={b.id} className="px-4 py-2">Pay Now</PayNowButton>
                ) : detailsBase ? (
                  <Link href={`${detailsBase}/${b.id}`} className="font-semibold text-burgundy hover:underline">Details</Link>
                ) : <button aria-label="More actions" className="rounded-full p-1.5 text-muted-warm hover:bg-[#F7EAD7]"><MoreHorizontal className="h-5 w-5" /></button>}
              </td>
            </tr>
          ))}
          {bookings.length === 0 && <tr><td colSpan={6} className="px-5 py-12 text-center text-muted-warm">No bookings to show yet.</td></tr>}
        </tbody>
      </table>
    </TableScroll>
  );
}
