"use client";
import { bdt } from "@/lib/formatters";
import { PaymentBadge } from "@/components/dashboard/payment-badge";
import type { Payment } from "@/lib/types/payments";
import { fmtDate } from "@/lib/formatters";
export function PaymentsTable({ payments, showManager = false }: { payments: Payment[]; showManager?: boolean }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead><tr className="border-b border-border-warm bg-ivory/70 text-xs font-bold tracking-wide text-muted-warm">
          <th className="px-5 py-3.5">CUSTOMER</th>{showManager && <th className="px-3 py-3.5">CATERING MANAGER</th>}
          <th className="px-3 py-3.5">AMOUNT</th><th className="px-3 py-3.5">PAYMENT METHOD</th><th className="px-3 py-3.5">TRANSACTION</th><th className="px-5 py-3.5">STATUS</th>
        </tr></thead>
        <tbody>
          {payments.map((p) => (
            <tr key={p.id} className="border-b border-border-warm/70 last:border-0 hover:bg-ivory/60">
              <td className="px-5 py-4"><div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FBEED3] font-heading font-semibold text-burgundy">{(p.customerName || "C").charAt(0)}</span>
                <div><p className="font-semibold">{p.customerName}</p><p className="text-xs text-muted-warm">{fmtDate(p.date)} · {p.bookingId}</p></div>
              </div></td>
              {showManager && <td className="px-3 py-4"><p className="font-medium">{p.businessName}</p><p className="text-xs text-muted-warm">{p.managerName}</p></td>}
              <td className="whitespace-nowrap px-3 py-4 font-semibold">{bdt(p.amount)}</td>
              <td className="px-3 py-4"><span className="rounded-lg bg-[#F7EAD7] px-2.5 py-1 text-xs font-semibold">{p.method}</span></td>
              <td className="px-3 py-4 text-muted-warm">{p.tranId}</td>
              <td className="px-5 py-4"><PaymentBadge status={p.status} /></td>
            </tr>
          ))}
          {payments.length === 0 && <tr><td colSpan={6} className="px-5 py-12 text-center text-muted-warm">No transactions yet.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
