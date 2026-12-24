"use client";
import { Badge } from "@/components/ui/badge";
export function PaymentBadge({ status }: { status: string }) {
  const cls = status === "paid" ? "bg-green-100 text-green-800" : status === "failed" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800";
  return <Badge className={cls}><span className="h-1.5 w-1.5 rounded-full bg-current" />{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>;
}
