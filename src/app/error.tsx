"use client";
import Link from "next/link";
import { ArrowRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center">
      <p className="font-heading text-6xl font-semibold text-burgundy">Oops</p>
      <div className="mt-3 h-1 w-32 rounded bg-saffron" />
      <h1 className="mt-6 font-heading text-3xl font-semibold text-charcoal md:text-4xl">
        Something went wrong in the kitchen
      </h1>
      <p className="mt-4 max-w-lg leading-7 text-muted-warm">
        We could not load this page right now. Please try again, or go back to the home page.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button className="px-6 py-3" onClick={reset}>
          <RotateCcw className="h-4 w-4" /> Try Again
        </Button>
        <Link href="/">
          <Button variant="outline" className="px-6 py-3">
            Back to Home <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </main>
  );
}
