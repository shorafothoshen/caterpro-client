"use client";
import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { dashboardPathForRole } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ClocheLogo } from "@/components/layout/cloche-logo";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { AiAssistant } from "@/components/ai/ai-assistant";

export default function UnauthorizedPage() {
  const { data: session } = useSession();
  const role = (session?.user as { role?: unknown } | undefined)?.role;
  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      <Navbar />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <span className="mb-8">
          <ClocheLogo />
        </span>
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#FBEED3] text-burgundy">
          <LockKeyhole className="h-9 w-9" />
        </span>
        <h1 className="mt-6 font-heading text-5xl font-semibold text-charcoal">
          You do not have access to this page
        </h1>
        <p className="mt-4 max-w-md leading-7 text-muted-warm">
          {session?.user
            ? "This area is reserved for a different CaterPro role. Go back to your own dashboard, or explore catering packages."
            : "This area is reserved for a different CaterPro role. Sign in with the right account, or go back to explore catering packages."}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {session?.user ? (
            <Link href={dashboardPathForRole(role)}>
              <Button className="px-8 py-3.5">Go to My Dashboard</Button>
            </Link>
          ) : (
            <Link href="/login">
              <Button className="px-8 py-3.5">Sign In</Button>
            </Link>
          )}
          <Link href="/">
            <Button variant="outline" className="px-8 py-3.5">
              Back to Home
            </Button>
          </Link>
        </div>
      </main>
      <Footer />
      <AiAssistant />
    </div>
  );
}
