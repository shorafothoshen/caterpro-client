import { Suspense } from "react";
import { PackagesInitial } from "@/components/packages/packages-initial";
import { PackageSkeletonGrid } from "@/components/packages/package-skeleton-grid";

/* Shell + skeleton paint at once; the first page of packages
 * streams in from the server. Cached 5 minutes, cleared on change. */
export const revalidate = 300;

export default function PackagesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16">
          <PackageSkeletonGrid />
        </div>
      }
    >
      <PackagesInitial />
    </Suspense>
  );
}
