import dns from 'node:dns';
dns.setServers(['8.8.8.8', '8.8.4.4']);
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { ClocheLogo } from "@/components/layout/cloche-logo";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-ivory">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <ClocheLogo />
        <Link href="/" className="inline-flex items-center gap-2 rounded-full border border-border-warm bg-white px-4 py-2 text-sm font-semibold hover:border-burgundy hover:text-burgundy"><ArrowLeft className="h-4 w-4" /> Back to Home</Link>
      </header>
      <main className="px-4 pb-16 pt-4 sm:px-6">{children}</main>
    </div>
  );
}
