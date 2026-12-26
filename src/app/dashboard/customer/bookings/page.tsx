"use client";
import { Suspense } from "react";
import { CustomerBookingsContent } from "@/components/dashboard/customer-bookings-content";

export default function CustomerBookingsPage() {
  return (
    <Suspense fallback={<p className="py-12 text-center text-sm text-muted-warm">Loading your bookings...</p>}>
      <CustomerBookingsContent />
    </Suspense>
  );
}
