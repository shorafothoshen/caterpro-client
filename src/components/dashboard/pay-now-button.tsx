"use client";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";

/**
 * Pay Now - starts Stripe Checkout through this app's own route
 * (POST /api/checkout_sessions). The amount is dynamic and decided
 * on the server from the backend booking, never here.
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
    setLoading(true);
    try {
      const res = await fetch("/api/checkout_sessions", {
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
