import { fetchPackagesPage } from "@/lib/api/packages";
import { loadCategoryNames } from "@/lib/api/categories";
import { PackagesContent } from "@/components/packages/packages-content";

/* First page + category names load on the server in parallel.
 * Behind Suspense in the page, so the skeleton paints at once on a
 * cold visit. Filter changes still go through the backend
 * search/filter/sort/pagination. */
export async function PackagesInitial() {
  const [firstPage, categoryNames] = await Promise.all([
    fetchPackagesPage({ page: 1, limit: 6, sort: "featured", maxPrice: 5000 }),
    loadCategoryNames(),
  ]);
  return (
    <PackagesContent
      initialItems={firstPage?.packages ?? null}
      initialTotal={firstPage?.total ?? 0}
      initialTotalPages={firstPage?.totalPages ?? 1}
      initialCategoryNames={categoryNames}
    />
  );
}
