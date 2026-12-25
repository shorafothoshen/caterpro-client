"use client";
export function PackageSkeletonGrid({ count = 6 }: { count?: number }) {
  return <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: count }).map((_, i) => (
    <div key={i} className="overflow-hidden rounded-3xl border border-border-warm bg-white"><div className="arch-top h-52 animate-pulse bg-[#F1E2CC]" /><div className="space-y-3 p-5"><div className="h-6 w-2/3 animate-pulse rounded bg-[#F1E2CC]" /><div className="h-4 w-full animate-pulse rounded bg-[#F7EAD7]" /><div className="h-4 w-1/2 animate-pulse rounded bg-[#F7EAD7]" /></div></div>
  ))}</div>;
}
