"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronDown, LogOut, LayoutDashboard, Menu, X } from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ClocheLogo } from "@/components/layout/cloche-logo";
const NAV = [
  { href: "/", label: "Home" }, { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" }, { href: "/contact", label: "Contact" },
];
export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const user = session?.user;
  const showAccount = Boolean(user);
  const displayName = user?.name ?? "";
  const displayEmail = user?.email ?? "";
  const profileImage = user?.image?.trim() ? user.image : "";
  const role = (user as { role?: string } | undefined)?.role ?? "customer";

  return (
    <header className="sticky top-0 z-50 border-b border-border-warm bg-ivory">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <ClocheLogo />
        <nav className="hidden items-center gap-8 lg:flex" aria-label="Main">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className={cn("text-[15px] font-medium transition hover:text-burgundy", pathname === item.href ? "font-semibold text-burgundy underline decoration-saffron decoration-2 underline-offset-8" : "text-charcoal")}>{item.label}</Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          {showAccount ? (
            <div className="relative">
              <button onClick={() => setMenuOpen((v) => !v)} className="flex items-center gap-2 rounded-full border border-border-warm bg-white py-1.5 pl-1.5 pr-3 hover:border-burgundy/40">
                {profileImage ? (
                  <Image src={profileImage} alt={displayName} width={36} height={36} unoptimized className="h-9 w-9 shrink-0 rounded-full object-cover" />
                ) : (
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-burgundy font-heading text-sm font-semibold text-ivory">{displayName.charAt(0)}</span>
                )}
                <span className="max-w-32 truncate text-sm font-semibold">{displayName.split(" ")[0]}</span>
                <ChevronDown className="h-4 w-4 text-muted-warm" />
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-border-warm bg-white shadow-xl">
                  <div className="flex items-center gap-3 border-b border-border-warm px-4 py-3">
                    {profileImage ? (
                      <Image src={profileImage} alt={displayName} width={40} height={40} unoptimized className="h-10 w-10 shrink-0 rounded-full object-cover" />
                    ) : (
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-burgundy font-heading text-base font-semibold text-ivory">{displayName.charAt(0)}</span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-charcoal">{displayName}</p>
                      <p className="truncate text-xs text-muted-warm">{displayEmail}</p>
                    </div>
                  </div>
                  <Link href={`/dashboard/${role}`} onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-4 py-3 text-sm font-medium hover:bg-ivory"><LayoutDashboard className="h-4 w-4 text-burgundy" /> Dashboard</Link>
                  <div className="border-t border-border-warm p-2"><button onClick={async () => { setMenuOpen(false); await signOut().catch(() => {}); router.refresh(); router.replace("/login"); }} className="flex w-full items-center gap-2 rounded-xl border border-burgundy/25 bg-[#FBEEE9] px-3 py-2.5 text-left text-sm font-semibold text-burgundy transition hover:bg-burgundy hover:text-ivory"><LogOut className="h-4 w-4 shrink-0" /> Logout</button></div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/login" className="px-3 py-2 text-[15px] font-semibold text-charcoal hover:text-burgundy">Login</Link>
              <Link href="/register"><Button>Register</Button></Link>
            </>
          )}
        </div>
        <button className="rounded-full p-2 hover:bg-[#F7EAD7] lg:hidden" aria-label="Toggle menu" onClick={() => setOpen((v) => !v)}>{open ? <X /> : <Menu />}</button>
      </div>
      {open && (
        <nav className="border-t border-border-warm bg-ivory px-4 py-4 lg:hidden" aria-label="Mobile">
          <div className="flex flex-col gap-1">
            {NAV.map((item) => <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className="rounded-xl px-3 py-2.5 font-medium hover:bg-[#F7EAD7]">{item.label}</Link>)}
            {showAccount ? (
              <Link href={`/dashboard/${role}`} onClick={() => setOpen(false)} className="rounded-xl px-3 py-2.5 font-semibold text-burgundy">Dashboard</Link>
            ) : (
              <div className="mt-2 flex gap-3 px-3"><Link href="/login"><Button variant="outline">Login</Button></Link><Link href="/register"><Button>Register</Button></Link></div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
