"use client";
import { BOOKING_STATUS_CLASS, BOOKING_STATUS_LABEL } from "@/lib/constants";
import type { BookingStatus } from "@/lib/types/bookings";
import { Badge } from "@/components/ui/badge";
export function StatusBadge({ status }: { status: BookingStatus }) {
  return <Badge className={BOOKING_STATUS_CLASS[status]}><span className="h-1.5 w-1.5 rounded-full bg-current" />{BOOKING_STATUS_LABEL[status]}</Badge>;
}
