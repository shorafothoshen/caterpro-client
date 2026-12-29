import { Suspense } from "react";
import { fetchPackagesPage } from "@/lib/api/packages";
import { loadCategoryNames } from "@/lib/api/categories";
import { PackagesContent } from "@/components/packages/packages-content";
import { PackageSkeletonGrid } from "@/components/packages/package-skeleton-grid";

/* First page + category names load on the server in parallel, so the
 * grid is already filled when the page opens. Filter changes after
 * that still go through the backend search/filter/sort/pagination. */
export const revalidate = 60;

export default async function PackagesPage() {
  const [firstPage, categoryNames] = await Promise.all([
    fetchPackagesPage({ page: 1, limit: 6, sort: "featured", maxPrice: 1200 }),
    loadCategoryNames(),
  ]);
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16"><PackageSkeletonGrid /></div>}>
      <PackagesContent
        initialItems={firstPage?.packages ?? null}
        initialTotal={firstPage?.total ?? 0}
        initialTotalPages={firstPage?.totalPages ?? 1}
        initialCategoryNames={categoryNames}
      />
    </Suspense>
  );
}
