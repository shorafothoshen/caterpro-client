"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function PackageSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-3xl border border-border-warm bg-white">
          <Skeleton className="arch-top h-52 rounded-none bg-[#F1E2CC]" />
          <div className="space-y-3 p-5">
            <Skeleton className="h-6 w-2/3 bg-[#F1E2CC]" />
            <Skeleton className="h-4 w-full bg-[#F7EAD7]" />
            <Skeleton className="h-4 w-1/2 bg-[#F7EAD7]" />
          </div>
        </div>
      ))}
    </div>
  );
}
