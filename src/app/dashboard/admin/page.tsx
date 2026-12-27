"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import {
  CalendarCheck2,
  CheckCircle2,
  Package,
  Users,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import {
  bookingStatusDistribution,
  demoPackages,
  demoPayments,
  IMAGES,
  monthlyBookings,
} from "@/lib/demo-data";
import { loadAdminPackages } from "@/lib/api/packages";
import { loadAdminStats } from "@/lib/api/admin";
import { loadAdminTransactions } from "@/lib/api/payments";
import { monthlyRevenueFromStats, statusSlicesFromStats } from "@/lib/formatters";
import { demoMode } from "@/lib/utils";
import { bdt } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { DataNotice } from "@/components/ui/data-notice";
import { StatCard } from "@/components/dashboard/stat-card";
import { ViewAllLink } from "@/components/ui/view-all-link";
import { PaymentsTable } from "@/components/dashboard/payments-table";
import { BookingStatusDonut } from "@/components/dashboard/booking-status-donut";
import { MonthlyBarChart } from "@/components/dashboard/monthly-bar-chart";
import type { AdminStats } from "@/lib/types/home";
import type { CateringPackage } from "@/lib/types/packages";
import type { Payment } from "@/lib/types/payments";

interface PopularRow {
  id: string;
  name: string;
  category: string;
  image: string;
  totalBookings: number;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [transactions, setTransactions] = useState<Payment[]>([]);
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [source, setSource] = useState<"loading" | "real" | "demo">("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      loadAdminStats(),
      loadAdminTransactions(5),
      loadAdminPackages(),
    ])
      .then(([statsResult, txResult, pkgResult]) => {
        if (!active) return;
        if (statsResult.ok) {
          setStats(statsResult.data);
          setTransactions(txResult.ok ? txResult.data : []);
          setPackages(pkgResult.ok ? pkgResult.data : []);
          setSource("real");
          if (!txResult.ok) setError(txResult.error);
        } else if (statsResult.fallback && demoMode()) {
          setSource("demo");
        } else {
          setSource("real");
          setError(statsResult.error);
        }
      })
      .catch(() => {
        if (!active) return;
        if (demoMode()) setSource("demo");
        else {
          setSource("real");
          setError("Could not load admin statistics. Please try again.");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const demo = source === "demo";
  const loading = source === "loading";
  const completed = demo
    ? 942
    : (stats?.bookingStatusDistribution.find(
        (row) => row.status === "completed",
      )?.count ?? 0);
  const popular: PopularRow[] = demo
    ? [...demoPackages]
        .sort((a, b) => b.totalBookings - a.totalBookings)
        .slice(0, 5)
        .map((p) => ({
          id: p.id,
          name: p.name,
          category: p.category,
          image: p.image,
          totalBookings: p.totalBookings,
        }))
    : (stats?.popularPackages ?? []).map((row) => {
        const pkg = packages.find((p) => p.id === row.packageId);
        return {
          id: row.packageId,
          name: row.packageName,
          category: pkg?.category ?? "Catering package",
          image: pkg?.image ?? IMAGES.banquet,
          totalBookings: row.totalBookings,
        };
      });
  const max = popular[0]?.totalBookings ?? 1;
  const value = (real: string, demoValue: string) =>
    loading ? "..." : demo ? demoValue : real;

  return (
    <div className="space-y-6">
      {error && <DataNotice message={error} />}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <StatCard
          label="Total Customers"
          value={value(String(stats?.totalCustomers ?? 0), "2,480")}
          hint={demo ? "12% this month" : "Registered customers"}
          icon={<Users className="h-6 w-6" />}
        />
        <StatCard
          label="Catering Managers"
          value={value(String(stats?.totalManagers ?? 0), "120")}
          hint={demo ? "8% this month" : "Authorized partners"}
          icon={<UtensilsCrossed className="h-6 w-6" />}
        />
        <StatCard
          label="Total Packages"
          value={value(String(stats?.totalPackages ?? 0), "356")}
          hint={demo ? "15% this month" : "All packages on the platform"}
          icon={<Package className="h-6 w-6" />}
        />
        <StatCard
          label="Total Bookings"
          value={value(String(stats?.totalBookings ?? 0), "1,284")}
          hint={demo ? "18% this month" : "All booking requests"}
          icon={<CalendarCheck2 className="h-6 w-6" />}
        />
        <StatCard
          label="Completed Events"
          value={value(String(completed), "942")}
          hint={demo ? "10% this month" : "Events marked completed"}
          icon={<CheckCircle2 className="h-6 w-6" />}
        />
        <StatCard
          label="Total Revenue"
          value={value(bdt(stats?.totalRevenue ?? 0), bdt(4860000))}
          hint={demo ? "22% vs last period" : "Verified paid payments"}
          icon={<Wallet className="h-6 w-6" />}
        />
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[1.7fr_1.3fr]">
        <Card className="p-6">
          <h2 className="font-heading text-2xl font-semibold">
            Monthly Revenue
          </h2>
          <p className="text-sm text-muted-warm">
            Revenue performance · last 6 months
          </p>
          <div className="mt-3">
            <MonthlyBarChart
              metric="revenue"
              data={
                demo
                  ? monthlyBookings
                  : stats
                    ? monthlyRevenueFromStats(stats)
                    : []
              }
            />
          </div>
          <p className="mt-2 flex items-center gap-2 text-xs text-muted-warm">
            <span className="h-2.5 w-2.5 rounded-full bg-burgundy" /> Total
            revenue{" "}
            {demo
              ? `${bdt(4860000)} · 22% growth`
              : bdt(stats?.totalRevenue ?? 0)}
          </p>
        </Card>
        <Card className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-heading text-2xl font-semibold">
                Booking Status
              </h2>
              <p className="text-sm text-muted-warm">
                All bookings · last 6 months
              </p>
            </div>
            <ViewAllLink href="/dashboard/admin/bookings" />
          </div>
          <div className="mt-4">
            <BookingStatusDonut
              data={
                demo
                  ? bookingStatusDistribution
                  : stats
                    ? statusSlicesFromStats(stats)
                    : []
              }
            />
          </div>
        </Card>
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[1.7fr_1fr]">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between px-5 pb-2 pt-5">
            <h2 className="font-heading text-2xl font-semibold">
              Recent Transactions
            </h2>
            <ViewAllLink href="/dashboard/admin/transactions" />
          </div>
          <PaymentsTable
            payments={demo ? demoPayments.slice(0, 5) : transactions}
            showManager
          />
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-2xl font-semibold">
              Popular Packages
            </h2>
            <ViewAllLink href="/dashboard/admin/packages" />
          </div>
          {popular.length === 0 ? (
            <p className="mt-5 text-sm leading-6 text-muted-warm">
              No bookings yet. Popular packages will appear here after customers
              start booking.
            </p>
          ) : (
            <ul className="mt-5 space-y-4">
              {popular.map((p) => (
                <li key={p.id} className="flex items-center gap-3">
                  <Image
                    src={p.image}
                    alt=""
                    width={100}
                    height={80}
                    className="h-12 w-14 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{p.name}</p>
                    <p className="text-xs text-muted-warm">
                      {p.category} · {p.totalBookings} bookings
                    </p>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#F1E2CC]">
                      <div
                        className="h-full rounded-full bg-burgundy"
                        style={{
                          width: `${Math.round((p.totalBookings / max) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                  <strong className="font-heading text-lg">
                    {p.totalBookings}
                  </strong>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
