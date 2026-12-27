"use client";
import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Clock3, Wallet, XCircle } from "lucide-react";
import { loadAdminStats } from "@/lib/api/admin";
import { loadAdminTransactions } from "@/lib/api/payments";
import { cn } from "@/lib/utils";
import { bdt } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { DataNotice } from "@/components/ui/data-notice";
import { StatCard } from "@/components/dashboard/stat-card";
import { BookingsTable } from "@/components/dashboard/bookings-table";
import { PaymentsTable } from "@/components/dashboard/payments-table";
import type { AdminStats } from "@/lib/types/home";
import type { Payment } from "@/lib/types/payments";
import type { PaymentStatus } from "@/lib/types/bookings";

const FILTERS: { label: string; value: PaymentStatus | "all" }[] = [
  { label: "All Transactions", value: "all" },
  { label: "Paid", value: "paid" },
  { label: "Pending", value: "pending" },
  { label: "Failed", value: "failed" },
  { label: "Refunded", value: "refunded" },
];

export default function AdminTransactionsPage() {
  const [filter, setFilter] =
    useState<(typeof FILTERS)[number]["value"]>("all");
  const [payments, setPayments] = useState<Payment[] | null>(null);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [source, setSource] = useState<"loading" | "real">("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([loadAdminTransactions(100), loadAdminStats()])
      .then(([txResult, statsResult]) => {
        if (!active) return;
        if (txResult.ok) {
          setPayments(txResult.data);
          setStats(statsResult.ok ? statsResult.data : null);
          setSource("real");
          if (!statsResult.ok) setError(statsResult.error);
        } else {
          setPayments([]);
          setSource("real");
          setError(txResult.error);
        }
      })
      .catch(() => {
        if (!active) return;
        setPayments([]);
        setSource("real");
        setError("Could not load transactions. The server may be unreachable - please try again.");
      });
    return () => {
      active = false;
    };
  }, []);

  const all = useMemo(() => payments ?? [], [payments]);
  const filtered = useMemo(
    () => (filter === "all" ? all : all.filter((pay) => pay.status === filter)),
    [filter, all],
  );
  const awaiting = stats?.awaitingPayment ?? [];
  const revenue =
    stats?.totalRevenue ??
    all
      .filter((pay) => pay.status === "paid")
      .reduce((sum, pay) => sum + pay.amount, 0);
  const successful =
    stats?.totalPaidPayments ??
    all.filter((pay) => pay.status === "paid").length;
  const pending = all.filter(
    (pay) => pay.status === "pending" || pay.status === "unpaid",
  ).length;
  const failed = all.filter((pay) => pay.status === "failed").length;
  const loading = source === "loading";

  return (
    <div className="space-y-6">
      {error && <div className="flex flex-wrap items-center gap-3"><div className="flex-1"><DataNotice message={error} /></div><button onClick={() => window.location.reload()} className="rounded-full border border-border-warm bg-white px-4 py-2 text-sm font-semibold text-burgundy hover:border-burgundy">Retry</button></div>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Platform Revenue"
          value={loading ? "..." : bdt(revenue)}
          hint="Verified payments"
          icon={<Wallet className="h-6 w-6" />}
        />
        <StatCard
          label="Successful"
          value={loading ? "..." : String(successful)}
          hint="Paid transactions"
          icon={<CheckCircle2 className="h-6 w-6" />}
        />
        <StatCard
          label="Pending"
          value={loading ? "..." : String(pending)}
          hint="Awaiting verification"
          icon={<Clock3 className="h-6 w-6" />}
        />
        <StatCard
          label="Failed"
          value={loading ? "..." : String(failed)}
          hint="Gateway declined"
          icon={<XCircle className="h-6 w-6" />}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-semibold transition",
              filter === f.value
                ? "bg-burgundy text-ivory"
                : "border border-border-warm bg-white hover:border-burgundy",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>
      <Card className="overflow-hidden">
        <h2 className="px-5 pb-2 pt-5 font-heading text-2xl font-semibold">
          Transactions
        </h2>
        {loading ? (
          <p className="px-5 py-12 text-center text-sm text-muted-warm">
            Loading transactions...
          </p>
        ) : (
          <PaymentsTable payments={filtered} showManager />
        )}
      </Card>
      <Card className="overflow-hidden">
        <h2 className="px-5 pb-2 pt-5 font-heading text-2xl font-semibold">
          Completed Bookings Awaiting Payment
        </h2>
        {loading ? (
          <p className="px-5 py-12 text-center text-sm text-muted-warm">Loading bookings awaiting payment...</p>
        ) : (
          <BookingsTable bookings={awaiting} showCustomer showPayNow={false} />
        )}
      </Card>
    </div>
  );
}
