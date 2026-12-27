import { Skeleton } from "@/components/ui/skeleton";

export function PackageDetailsLoading() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14" role="status" aria-label="Loading package details">
      <Skeleton className="h-5 w-64 max-w-full bg-[#F7EAD7]" />
      <div className="mt-6 grid items-start gap-10 lg:grid-cols-[1.65fr_1fr]">
        <div>
          <Skeleton className="arch h-[340px] w-full sm:h-[460px]" />
          <div className="mt-4 grid grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-2xl bg-[#F7EAD7] sm:h-24" />
            ))}
          </div>
          <Skeleton className="mt-8 h-8 w-44 rounded-full" />
          <Skeleton className="mt-4 h-12 w-3/4" />
          <div className="mt-4 space-y-3">
            <Skeleton className="h-4 w-full bg-[#F7EAD7]" />
            <Skeleton className="h-4 w-full bg-[#F7EAD7]" />
            <Skeleton className="h-4 w-2/3 bg-[#F7EAD7]" />
          </div>
        </div>
        <aside className="rounded-3xl border border-border-warm bg-white p-6" aria-hidden="true">
          <Skeleton className="h-10 w-40" />
          <Skeleton className="mt-2 h-4 w-28 bg-[#F7EAD7]" />
          <div className="mt-6 space-y-4">
            <Skeleton className="h-12 w-full rounded-full bg-[#F7EAD7]" />
            <Skeleton className="h-12 w-full rounded-full bg-[#F7EAD7]" />
            <Skeleton className="h-12 w-full rounded-full bg-[#F7EAD7]" />
          </div>
          <Skeleton className="mt-6 h-14 w-full rounded-full bg-burgundy/25" />
          <Skeleton className="mx-auto mt-4 h-4 w-48 bg-[#F7EAD7]" />
        </aside>
      </div>
    </section>
  );
}
