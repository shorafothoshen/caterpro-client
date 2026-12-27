import { Skeleton } from "@/components/ui/skeleton";

export function DashboardLoading() {
  return (
    <div role="status" aria-label="Loading dashboard">
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-3xl border border-border-warm bg-white p-5">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-24 bg-[#F7EAD7]" />
              <Skeleton className="h-11 w-11 rounded-2xl bg-[#FBEED3]" />
            </div>
            <Skeleton className="mt-4 h-9 w-20" />
            <Skeleton className="mt-3 h-4 w-32 bg-[#F7EAD7]" />
          </div>
        ))}
      </div>
      <div className="mt-6 rounded-3xl border border-border-warm bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-10 w-28 rounded-full bg-[#F7EAD7]" />
        </div>
        <div className="mt-6 space-y-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 border-b border-border-warm/70 pb-4 last:border-none last:pb-0">
              <Skeleton className="arch-sm h-14 w-12 shrink-0" />
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-3.5 w-1/2 bg-[#F7EAD7]" />
              </div>
              <Skeleton className="hidden h-7 w-24 rounded-full bg-[#FBEED3] sm:block" />
              <Skeleton className="hidden h-4 w-20 md:block" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
