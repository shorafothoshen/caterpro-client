"use client";
import { bdt, fmtDate } from "@/lib/formatters";
import { PaymentBadge } from "@/components/dashboard/payment-badge";
import { TableScroll } from "@/components/dashboard/table-scroll";
import { TruncatedText } from "@/components/dashboard/truncated-text";
import { DownloadInvoiceButton } from "@/components/dashboard/download-invoice-button";
import type { Booking } from "@/lib/types/bookings";
import type { Payment } from "@/lib/types/payments";

/**
 * Payments table. When the customer's bookings are passed (Payment
 * History tab), each paid row gets an invoice download matched to its
 * booking. Admin/manager views pass no bookings, so no invoice column.
 */
export function PaymentsTable({
  payments,
  bookings,
  showManager = false,
}: {
  payments: Payment[];
  bookings?: Booking[];
  showManager?: boolean;
}) {
  const showInvoice = bookings !== undefined;
  const columnCount = 5 + (showManager ? 1 : 0) + (showInvoice ? 1 : 0);
  return (
    <TableScroll label="Payments table">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead><tr className="border-b border-border-warm bg-ivory/70 text-xs font-bold tracking-wide text-muted-warm">
          <th className="px-5 py-3.5">CUSTOMER</th>{showManager && <th className="px-3 py-3.5">CATERING MANAGER</th>}
          <th className="px-3 py-3.5">AMOUNT</th><th className="px-3 py-3.5">PAYMENT METHOD</th><th className="px-3 py-3.5">TRANSACTION</th><th className="px-3 py-3.5">STATUS</th>
          {showInvoice && <th className="px-5 py-3.5">INVOICE</th>}
        </tr></thead>
        <tbody>
          {payments.map((p) => {
            const booking = bookings?.find((b) => b.id === p.bookingId);
            return (
            <tr key={p.id} className="border-b border-border-warm/70 last:border-0 hover:bg-ivory/60">
              <td className="px-5 py-4"><div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FBEED3] font-heading font-semibold text-burgundy">{(p.customerName || "C").charAt(0)}</span>
                <div className="min-w-0"><TruncatedText text={p.customerName} className="font-semibold" /><TruncatedText text={`${fmtDate(p.date)} · ${p.bookingId}`} className="text-xs text-muted-warm" /></div>
              </div></td>
              {showManager && <td className="px-3 py-4"><TruncatedText text={p.businessName} className="font-medium" /><TruncatedText text={p.managerName} className="text-xs text-muted-warm" /></td>}
              <td className="whitespace-nowrap px-3 py-4 font-semibold">{bdt(p.amount)}</td>
              <td className="px-3 py-4"><span className="rounded-lg bg-[#F7EAD7] px-2.5 py-1 text-xs font-semibold">{p.method}</span></td>
              <td className="px-3 py-4 text-muted-warm"><TruncatedText text={p.tranId} className="max-w-[180px]" /></td>
              <td className="px-3 py-4"><PaymentBadge status={p.status} /></td>
              {showInvoice && (
                <td className="px-5 py-4">
                  {booking && p.status === "paid" ? (
                    <DownloadInvoiceButton booking={booking} payment={p} label="Invoice" className="rounded-full" />
                  ) : (
                    <span className="text-xs text-muted-warm">-</span>
                  )}
                </td>
              )}
            </tr>
            );
          })}
          {payments.length === 0 && <tr><td colSpan={columnCount} className="px-5 py-12 text-center text-muted-warm">No transactions yet.</td></tr>}
        </tbody>
      </table>
    </TableScroll>
  );
}
