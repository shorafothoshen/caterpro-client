"use client";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { fetchPackages } from "@/lib/api/packages";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { PackageCard } from "@/components/packages/package-card";
import { PackageSkeletonGrid } from "@/components/packages/package-skeleton-grid";
import type { CateringPackage } from "@/lib/types/packages";

export default function CustomerPackagesPage() {
  const [packages, setPackages] = useState<CateringPackage[] | null>(null);
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [category, setCategory] = useState("All");
  useEffect(() => {
    fetchPackages()
      .then(setPackages)
      .catch(() => setPackages([]));
  }, []);
  const filtered = useMemo(
    () =>
      (packages ?? []).filter(
        (p) =>
          (category === "All" || p.category === category) &&
          p.name.toLowerCase().includes(search.toLowerCase()),
      ),
    [packages, search, category],
  );
  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {["All", ...Array.from(new Set((packages ?? []).map((p) => p.category)))].map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold transition",
                category === c
                  ? "bg-burgundy text-ivory"
                  : "border border-border-warm bg-white hover:border-burgundy",
              )}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="relative md:w-72">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-warm" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search packages..."
            className="rounded-full pl-10"
            aria-label="Search packages"
          />
        </div>
      </div>
      <p className="mt-5 text-sm text-muted-warm">
        <strong className="text-burgundy">{filtered.length}</strong> packages
        available for your next event
      </p>
      <div className="mt-4">
        {packages === null ? (
          <PackageSkeletonGrid />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No packages found"
            message="Try another category or search term."
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 2xl:grid-cols-3">
            {filtered.map((p) => (
              <PackageCard key={p.id} pkg={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
