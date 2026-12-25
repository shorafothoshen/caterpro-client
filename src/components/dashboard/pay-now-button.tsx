"use client";
import { useState, type ReactNode } from "react";
import { demoMode } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";

/**
 * Pay Now - starts Stripe Checkout through this app's own route
 * (POST /api/payment/checkout). The amount is decided on the server
 * from the backend booking, never here. Demo mode keeps the design
 * preview and says clearly that real payment needs live mode.
 */
export function PayNowButton({
  bookingId,
  className,
  children,
}: {
  bookingId: string;
  className?: string;
  children: ReactNode;
}) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  async function handlePay() {
    if (loading) return;
    if (demoMode()) {
      toast({
        title: "Demo mode preview",
        description:
          "Stripe payment needs live mode: set NEXT_PUBLIC_DEMO_MODE=false, fill the Stripe and MongoDB env vars, and run the Express backend.",
        variant: "error",
      });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/payment/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId }),
      });
      const json = (await res.json().catch(() => null)) as
        | { url?: string; message?: string }
        | null;
      if (!res.ok || !json?.url) {
        toast({
          title: "Could not start payment",
          description: json?.message ?? "Please try again in a moment.",
          variant: "error",
        });
        setLoading(false);
        return;
      }
      window.location.href = json.url;
    } catch {
      toast({
        title: "Could not start payment",
        description: "Network error. Please check your connection and try again.",
        variant: "error",
      });
      setLoading(false);
    }
  }

  return (
    <Button className={className} disabled={loading} onClick={handlePay}>
      {loading ? "Redirecting to Stripe..." : children}
    </Button>
  );
}
