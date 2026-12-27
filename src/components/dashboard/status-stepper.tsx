"use client";
import { Check } from "lucide-react";
import { STATUS_STEPS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { BookingStatus } from "@/lib/types/bookings";
export function StatusStepper({ status, paymentStatus, vertical = false }: { status: BookingStatus; paymentStatus: string; vertical?: boolean }) {
  const order = ["pending", "confirmed", "preparation", "in-progress", "completed"];
  const currentIdx = status === "rejected" || status === "cancelled" ? -1 : order.indexOf(status);
  const done = (key: string, idx: number) => key === "paid" ? paymentStatus === "paid" : idx <= currentIdx;
  if (vertical) return (
    <ol className="space-y-4">{STATUS_STEPS.map((step, i) => {
      const isDone = done(step.key, i); const isCurrent = !isDone && i === currentIdx + 1;
      return <li key={step.key} className={cn("flex items-center gap-3 rounded-2xl px-3 py-2", isCurrent && "bg-[#FBEED3]")}>
        <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold", isDone ? "border-saffron bg-saffron text-white" : isCurrent ? "border-saffron text-saffron" : "border-border-warm text-muted-warm")}>{isDone ? <Check className="h-4 w-4" /> : i + 1}</span>
        <span className="flex-1"><span className="block text-sm font-semibold">{step.label}</span><span className="block text-xs text-muted-warm">{step.hint}</span></span>
      </li>;
    })}</ol>
  );
  return (
    <ol className="flex flex-wrap items-start gap-y-4">{STATUS_STEPS.map((step, i) => {
      const isDone = done(step.key, i);
      return <li key={step.key} className="flex min-w-[92px] flex-1 items-start last:flex-none">
        <div className="flex flex-col items-center text-center">
          <span className={cn("flex h-11 w-11 items-center justify-center rounded-full border-2 font-bold", isDone ? "border-saffron bg-saffron text-white" : "border-border-warm bg-white text-muted-warm")}>{isDone ? <Check className="h-5 w-5" /> : i + 1}</span>
          <span className="mt-2 text-sm font-semibold">{step.label}</span>
          <span className="hidden text-xs text-muted-warm md:block">{step.hint}</span>
        </div>
        {i < STATUS_STEPS.length - 1 && <span className={cn("mx-2 mt-5 h-0.5 flex-1 rounded", done(STATUS_STEPS[i + 1].key, i + 1) || i < currentIdx ? "bg-saffron" : "bg-border-warm")} />}
      </li>;
    })}</ol>
  );
}

/** Honest load-error / empty-data notice in the dashboard card style. */
