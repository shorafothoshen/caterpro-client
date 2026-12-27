import { PackageSkeletonGrid } from "@/components/packages/package-skeleton-grid";
import { Skeleton } from "@/components/ui/skeleton";

export function PackagesLoading() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16" role="status" aria-label="Loading packages">
      <Skeleton className="h-14 w-80 max-w-full" />
      <Skeleton className="mt-4 h-5 w-full max-w-xl bg-[#F7EAD7]" />
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Skeleton className="h-12 flex-1 rounded-full" />
        <Skeleton className="h-12 rounded-full sm:w-64" />
      </div>
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="hidden rounded-3xl border border-border-warm bg-white p-5 lg:block" aria-hidden="true">
          <Skeleton className="h-6 w-24" />
          <div className="mt-5 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full rounded-full bg-[#F7EAD7]" />
            ))}
          </div>
          <Skeleton className="mt-6 h-6 w-32" />
          <Skeleton className="mt-3 h-2 w-full rounded-full" />
          <Skeleton className="arch-sm mt-6 h-32 w-full bg-[#FDF1DE]" />
        </aside>
        <div>
          <Skeleton className="h-7 w-48" />
          <div className="mt-5">
            <PackageSkeletonGrid count={9} />
          </div>
        </div>
      </div>
    </section>
  );
}
