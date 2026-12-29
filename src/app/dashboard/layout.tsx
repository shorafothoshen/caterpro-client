import dns from 'node:dns';
dns.setServers(['8.8.8.8', '8.8.4.4']);
import { Suspense, type ReactNode } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<p className="py-12 text-center text-sm text-muted-warm">Loading your dashboard...</p>}>
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
