"use client";
import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { loadMyPayments } from "@/lib/api/payments";
import { downloadInvoice } from "@/lib/invoice";
import type { Booking } from "@/lib/types/bookings";
import type { Payment } from "@/lib/types/payments";

/**
 * Download Invoice - paid bookings only. The PDF is generated in the
 * browser from the real booking data, with the matching payment record
 * (method, date, transaction id) loaded when available.
 */
export function DownloadInvoiceButton({
  booking,
  payment: knownPayment,
  label = "Download Invoice",
  className,
}: {
  booking: Booking;
  payment?: Payment | null;
  label?: string;
  className?: string;
}) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const paid = booking.paymentStatus === "paid";

  async function handleDownload() {
    if (!paid || loading) return;
    setLoading(true);
    try {
      let payment = knownPayment ?? null;
      if (!payment && booking.customerId) {
        const result = await loadMyPayments(booking.customerId).catch(
          () => null,
        );
        if (result?.ok) {
          payment =
            result.data.find(
              (row) => row.bookingId === booking.id && row.status === "paid",
            ) ?? null;
        }
      }
      downloadInvoice({ booking, payment });
      toast({
        title: "Invoice downloaded",
        description: "Your PDF invoice has been saved.",
        variant: "success",
      });
    } catch {
      toast({
        title: "Could not download invoice",
        description: "Please try again in a moment.",
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      variant="outline"
      className={className}
      disabled={!paid || loading}
      title={
        paid
          ? "Download PDF invoice"
          : "Invoice is available after payment is completed"
      }
      onClick={handleDownload}
    >
      <Download className="h-4 w-4" />
      {loading ? "Preparing..." : label}
    </Button>
  );
}
