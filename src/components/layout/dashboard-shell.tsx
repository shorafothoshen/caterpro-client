"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Bell, CalendarCheck2, CalendarClock, Compass, CreditCard, LayoutDashboard, LogOut, Menu, Package, Search, Sparkles, Tags, UserRound, Users, UtensilsCrossed, Wallet, type LucideIcon } from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";
import { loadManagerBookings } from "@/lib/api/bookings";
import { cn, dashboardPathForRole, demoMode } from "@/lib/utils";
import { ClocheLogo } from "@/components/layout/cloche-logo";
import { Button } from "@/components/ui/button";

type Role = "customer" | "manager" | "admin";
const MENUS: Record<Role, { href: string; label: string; icon: LucideIcon; badge?: number }[]> = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/customer/packages", label: "Explore Packages", icon: Compass },
    { href: "/dashboard/customer/bookings?tab=all", label: "My Bookings", icon: CalendarCheck2 },
    { href: "/dashboard/customer/bookings?tab=payments", label: "Payment History", icon: CreditCard },
    { href: "/dashboard/customer/profile", label: "Profile", icon: UserRound },
  ],
  manager: [
    { href: "/dashboard/manager", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/manager/packages", label: "My Packages", icon: Package },
    { href: "/dashboard/manager/bookings", label: "Booking Requests", icon: CalendarClock, badge: 3 },
    { href: "/dashboard/manager/events", label: "Confirmed Events", icon: CalendarCheck2 },
    { href: "/dashboard/manager/payments", label: "Payments", icon: Wallet },
    { href: "/dashboard/manager/profile", label: "Profile", icon: UserRound },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/managers", label: "Catering Managers", icon: UtensilsCrossed },
    { href: "/dashboard/admin/customers", label: "Customers", icon: Users },
    { href: "/dashboard/admin/packages", label: "Packages", icon: Package },
    { href: "/dashboard/admin/categories", label: "Categories", icon: Tags },
    { href: "/dashboard/admin/bookings", label: "All Bookings", icon: CalendarCheck2 },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
  ],
};
const TITLES: Record<string, string> = {
  "/dashboard/customer": "Welcome back, Shorafot", "/dashboard/customer/packages": "Explore Packages",
  "/dashboard/customer/bookings": "My Bookings", "/dashboard/customer/profile": "My Profile",
  "/dashboard/manager": "Manager Dashboard", "/dashboard/manager/packages": "My Packages",
  "/dashboard/manager/bookings": "Booking Requests", "/dashboard/manager/events": "Confirmed Events",
  "/dashboard/manager/payments": "Payments & Revenue", "/dashboard/manager/profile": "Business Profile",
  "/dashboard/admin": "Admin Dashboard", "/dashboard/admin/managers": "Catering Managers",
  "/dashboard/admin/customers": "Customers", "/dashboard/admin/packages": "All Packages",
  "/dashboard/admin/categories": "Catering Categories", "/dashboard/admin/bookings": "All Bookings",
  "/dashboard/admin/transactions": "Transactions",
};
const SUBTITLES: Record<Role, string> = {
  customer: "Here's what's happening with your catering bookings.",
  manager: "Manage your packages, bookings and revenue.",
  admin: "Platform overview and management",
};

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const role: Role = pathname.startsWith("/dashboard/manager") ? "manager" : pathname.startsWith("/dashboard/admin") ? "admin" : "customer";
  const isBookingDetails = /^\/dashboard\/customer\/bookings\/.+/.test(pathname);
  const [pendingCount, setPendingCount] = useState<number | null>(null);
  useEffect(() => {
    if (role !== "manager" || !session?.user) return;
    let active = true;
    loadManagerBookings().then((result) => {
      if (active && result.ok) setPendingCount(result.data.filter((b) => b.status === "pending").length);
    }).catch(() => {});
    return () => { active = false; };
  }, [role, session?.user, pathname]);
  const firstName = session?.user?.name?.split(" ")[0];
  const title = isBookingDetails
    ? "Booking Details"
    : pathname === "/dashboard/customer" && firstName
      ? `Welcome back, ${firstName}`
      : TITLES[pathname] ?? "Dashboard";
  const displayName = session?.user?.name ?? (role === "manager" ? "Dhaka Royal Catering" : role === "admin" ? "Admin" : "Shorafot Hossain");
  const displayEmail = session?.user?.email ?? (role === "manager" ? "Manager Account" : role === "admin" ? "admin@caterpro.com" : "shorafot@gmail.com");

  useEffect(() => {
    if (!demoMode() && !isPending && !session?.user) router.replace("/login");
  }, [isPending, session, router]);

  // Role guard (real mode only, so demo browsing of every dashboard
  // keeps working): a signed-in account that opens another role's
  // dashboard section is sent to its own dashboard. This also covers
  // the Google callback, which lands on /dashboard/customer before the
  // role is known.
  const sessionRole = (session?.user as { role?: unknown } | undefined)?.role;
  useEffect(() => {
    if (demoMode() || isPending || !session?.user) return;
    const ownRole = sessionRole === "admin" || sessionRole === "manager" ? sessionRole : "customer";
    if (ownRole !== role) router.replace(dashboardPathForRole(ownRole));
  }, [isPending, session, sessionRole, role, router]);

  const searchParams = useSearchParams();
  const search = searchParams.toString() ? `?${searchParams.toString()}` : "";

  if (!demoMode() && isPending) {
    return <div className="flex min-h-screen items-center justify-center bg-ivory"><p className="font-heading text-2xl text-burgundy">Loading your dashboard...</p></div>;
  }
  if (!demoMode() && !session?.user) return null;

  const sidebar = (
    <div className="flex h-full flex-col bg-burgundy text-ivory">
      <div className="px-6 pb-5 pt-6">
        <ClocheLogo light />
        {role !== "customer" && <span className="mt-4 inline-block rounded-full border border-saffron/50 px-3 py-1 text-xs font-semibold text-saffron">{role === "manager" ? "Manager panel" : "Admin panel"}</span>}
      </div>
      <nav className="flex-1 space-y-1.5 overflow-y-auto px-4" aria-label="Dashboard">
        {MENUS[role].map((item, i) => {
          const itemPath = item.href.split("?")[0];
          const onPaymentsTab = pathname === "/dashboard/customer/bookings" && search.includes("tab=payments");
          const active = role === "customer" && itemPath === "/dashboard/customer/bookings"
            ? onPaymentsTab ? item.label === "Payment History" : item.label === "My Bookings" && pathname.startsWith(itemPath)
            : itemPath === pathname || (itemPath !== `/dashboard/${role}` && pathname.startsWith(itemPath));
          return (
            <Link key={`${item.label}-${i}`} href={item.href} onClick={() => setMobileOpen(false)}
              className={cn("flex items-center gap-3 rounded-2xl px-4 py-3 text-[15px] font-medium transition", active ? "bg-saffron font-semibold text-maroon-dark" : "text-ivory/85 hover:bg-white/10")}>
              <item.icon className="h-5 w-5 shrink-0" /> <span className="flex-1">{item.label}</span>
              {(() => {
                const badge = item.label === "Booking Requests"
                  ? (session?.user ? pendingCount : demoMode() ? item.badge : null)
                  : item.badge;
                return badge ? <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-saffron px-1.5 text-xs font-bold text-maroon-dark">{badge}</span> : null;
              })()}
            </Link>
          );
        })}
      </nav>
      {role === "customer" && (
        <div className="mx-4 mb-5 rounded-3xl bg-maroon-dark p-5">
          <p className="flex items-center gap-2 font-heading text-lg font-semibold"><Sparkles className="h-5 w-5 text-saffron" /> Need a custom menu?</p>
          <p className="mt-1.5 text-sm leading-6 text-ivory/80">Talk to our banquet team for weddings &amp; corporate events.</p>
          <Link href="/contact"><Button variant="saffron" className="mt-4 px-4 py-2">Contact Us</Button></Link>
        </div>
      )}
      <div className="border-t border-ivory/15 px-4 py-4">
        <button onClick={async () => { await signOut().catch(() => {}); router.push("/login"); }} className="flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 font-medium text-ivory/85 hover:bg-white/10"><LogOut className="h-5 w-5" /> Logout</button>
        <div className="mt-3 flex items-center gap-3 px-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-saffron font-heading text-lg font-semibold text-maroon-dark">{displayName.charAt(0)}</span>
          <div className="min-w-0"><p className="truncate text-sm font-semibold">{displayName}</p><p className="truncate text-xs text-ivory/65">{displayEmail}</p></div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-ivory lg:grid lg:grid-cols-[280px_1fr]">
      <aside className="sticky top-0 hidden h-screen lg:block">{sidebar}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button aria-label="Close menu" className="absolute inset-0 bg-maroon-dark/60" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[280px] shadow-2xl">{sidebar}</aside>
        </div>
      )}
      <div className="min-w-0">
        <header className="sticky top-0 z-40 border-b border-border-warm bg-ivory">
          <div className="flex items-center gap-3 px-4 py-4 sm:px-6 lg:px-8">
            <button aria-label="Open dashboard menu" onClick={() => setMobileOpen(true)} className="rounded-full p-2 hover:bg-[#F7EAD7] lg:hidden"><Menu className="h-6 w-6" /></button>
            <div className="min-w-0 flex-1">
              <h1 className="truncate font-heading text-[28px] font-semibold leading-tight text-charcoal sm:text-4xl">{title}</h1>
              {!isBookingDetails && <p className="hidden text-sm text-muted-warm sm:block">{SUBTITLES[role]}</p>}
            </div>
            <div className="relative hidden md:block">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-warm" />
              <input placeholder={role === "admin" ? "Search customers, bookings, managers..." : "Search bookings, packages..."} className="w-64 rounded-full border border-border-warm bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-burgundy xl:w-80" aria-label="Search dashboard" />
            </div>
            <button aria-label="Notifications" className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border-warm bg-white hover:border-burgundy">
              <Bell className="h-5 w-5" /><span className="absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full bg-saffron" />
            </button>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-burgundy font-heading text-lg font-semibold text-ivory">{displayName.charAt(0)}</span>
          </div>
          {demoMode() && !session?.user && (
            <p className="border-t border-border-warm bg-[#FBEED3] px-4 py-1.5 text-center text-xs font-medium text-burgundy sm:px-6">
              Demo mode preview - set NEXT_PUBLIC_DEMO_MODE=false before production/submission.
            </p>
          )}
        </header>
        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
