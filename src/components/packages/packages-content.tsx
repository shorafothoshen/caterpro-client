"use client";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal } from "lucide-react";
import { fetchPackagesPage } from "@/lib/api/packages";
import { loadCategoryNames } from "@/lib/api/categories";
import { DataNotice } from "@/components/ui/data-notice";
import { cn } from "@/lib/utils";
import { bdt } from "@/lib/formatters";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/ui/empty-state";
import { PackageCard } from "@/components/packages/package-card";
import { PackageSkeletonGrid } from "@/components/packages/package-skeleton-grid";
import type { CateringPackage } from "@/lib/types/packages";

const PAGE_SIZE = 6;

export function PackagesContent({
  initialItems = null,
  initialTotal = 0,
  initialTotalPages = 1,
  initialCategoryNames = [],
}: {
  initialItems?: CateringPackage[] | null;
  initialTotal?: number;
  initialTotalPages?: number;
  initialCategoryNames?: string[];
}) {
  const params = useSearchParams();
  const [pageItems, setPageItems] = useState<CateringPackage[] | null>(initialItems);
  const [total, setTotal] = useState(initialTotal);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [categoryNames, setCategoryNames] = useState<string[]>(initialCategoryNames);
  // Server already sent the first page - do not refetch it on mount.
  const skipFirstFetch = useRef(initialItems !== null && !params.get("category"));
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string[]>(() => {
    const c = params.get("category");
    return c ? [c] : [];
  });
  const [maxPrice, setMaxPrice] = useState(5000);
  const [minGuests, setMinGuests] = useState(0);
  const [sort, setSort] = useState("featured");
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [error, setError] = useState("");

  // Category filter options come from the API.
  useEffect(() => {
    if (!initialCategoryNames.length) {
      loadCategoryNames().then(setCategoryNames).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Any filter change goes back to page 1 (adjusting state during
  // render, as React recommends instead of an effect).
  const filterKey = JSON.stringify([search, selected, maxPrice, minGuests, sort]);
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (prevFilterKey !== filterKey) {
    setPrevFilterKey(filterKey);
    setPage(1);
  }

  // Backend search, filter, sort and pagination: the filter state
  // goes to GET /packages and the server meta drives the pager. A short
  // debounce keeps typing and the price slider from spamming requests.
  // Loading shows the skeleton; an empty server page shows the empty
  // state; only a failed request shows a soft error with retry.
  useEffect(() => {
    if (skipFirstFetch.current) {
      skipFirstFetch.current = false;
      return;
    }
    let active = true;
    const timer = setTimeout(() => {
      setPageItems(null);
      setError("");
      fetchPackagesPage({
        search,
        categories: selected,
        maxPrice,
        guests: minGuests,
        sort,
        page,
        limit: PAGE_SIZE,
      }).then((result) => {
        if (!active) return;
        if (result) {
          setPageItems(result.packages);
          setTotal(result.total);
          setTotalPages(Math.max(1, result.totalPages));
        } else {
          setPageItems([]);
          setTotal(0);
          setTotalPages(1);
          setError("Could not load packages right now. The server may be unreachable - please try again.");
        }
      }).catch(() => {
        if (active) { setPageItems([]); setTotal(0); setTotalPages(1); setError("Could not load packages right now. The server may be unreachable - please try again."); }
      });
    }, 300);
    return () => { active = false; clearTimeout(timer); };
  }, [search, selected, maxPrice, minGuests, sort, page]);

  const clearFilters = () => { setSearch(""); setSelected([]); setMaxPrice(5000); setMinGuests(0); setSort("featured"); };
  const toggleCategory = (c: string) => setSelected((s) => s.includes(c) ? s.filter((x) => x !== c) : [...s, c]);
  const filterCategories = [...categoryNames, ...selected.filter((c) => !categoryNames.includes(c))];

  const filterPanel = (
    <div className="rounded-3xl border border-border-warm bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between border-b border-border-warm pb-4">
        <h2 className="font-heading text-2xl font-semibold">Filters</h2>
        <SlidersHorizontal className="h-5 w-5 text-burgundy" />
      </div>
      <h3 className="mt-5 text-sm font-bold">Category</h3>
      <div className="mt-3 space-y-2.5">
        {filterCategories.map((c) => (
          <label key={c} className="flex cursor-pointer items-center gap-2.5 text-sm">
            <input type="checkbox" checked={selected.includes(c)} onChange={() => toggleCategory(c)} className="h-4 w-4 accent-[#6B1F2A]" /> {c}
          </label>
        ))}
      </div>
      <h3 className="mt-6 text-sm font-bold">Price Range</h3>
      <input type="range" min={300} max={5000} step={10} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="mt-3 w-full" aria-label="Maximum price per person" />
      <div className="mt-1 flex justify-between text-xs text-muted-warm"><span>300</span><span>1,200</span></div>
      <p className="mt-2 rounded-xl bg-[#FBEED3] px-3 py-2 text-center text-sm font-semibold text-burgundy">{bdt(300)} - {bdt(maxPrice)} <span className="block text-xs font-medium text-muted-warm">per person</span></p>
      <h3 className="mt-6 text-sm font-bold">Minimum Guests</h3>
      <Select value={minGuests} onChange={(e) => setMinGuests(Number(e.target.value))} className="mt-2" aria-label="Guest count">
        <option value={0}>Any number</option><option value={20}>Up to 20 guests</option><option value={30}>Up to 30 guests</option><option value={50}>Up to 50 guests</option>
        <option value={100}>Up to 100 guests</option><option value={200}>Up to 200 guests</option>
      </Select>
      <button onClick={clearFilters} className="mt-6 w-full text-center text-sm font-semibold text-burgundy underline underline-offset-4 hover:text-maroon-dark">Clear all filters</button>
      <div className="arch-sm mt-6 bg-[#FDF1DE] px-4 pb-5 pt-10 text-center">
        <p className="font-heading text-lg italic text-burgundy">Authentic taste,<br />served beautifully.</p>
      </div>
    </div>
  );

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <h1 className="font-heading text-5xl font-semibold text-charcoal md:text-6xl">Catering Services</h1>
      <p className="mt-3 max-w-2xl text-[16px] leading-7 text-muted-warm">Find the perfect package for your event - from intimate family gatherings to grand celebrations.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-warm" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search packages..." className="rounded-full py-3 pl-12" aria-label="Search packages" />
        </div>
        <Select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-full py-3 sm:w-64" aria-label="Sort packages">
          <option value="featured">Sort: Featured</option>
          <option value="price-asc">Sort: Price low to high</option>
          <option value="price-desc">Sort: Price high to low</option>
          <option value="rating">Sort: Highest rated</option>
        </Select>
        <Button variant="outline" className="lg:hidden" onClick={() => setFiltersOpen((v) => !v)}><SlidersHorizontal className="h-4 w-4" /> Filters</Button>
      </div>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[280px_1fr]">
        <aside className={cn("lg:sticky lg:top-24", filtersOpen ? "block" : "hidden lg:block")}>{filterPanel}</aside>
        <div>
          <div className="flex items-baseline justify-between gap-4">
            <p className="font-heading text-xl"><strong className="text-burgundy">{total}</strong> packages found</p>
            {total > 0 && <p className="text-sm text-muted-warm">Showing {(page - 1) * PAGE_SIZE + 1} - {Math.min(page * PAGE_SIZE, total)} of {total}</p>}
          </div>
          <div className="mt-5">
            {pageItems === null ? <PackageSkeletonGrid /> : error ? (
              <div className="space-y-4"><DataNotice message={error} /><Button variant="outline" onClick={() => window.location.reload()}>Retry</Button></div>
            ) : pageItems.length === 0 ? (
              <EmptyState title="No packages found" message="No packages match right now. Try a different search, category or price range - or clear the filters to see every package."
                action={<Button onClick={clearFilters}>Clear all filters</Button>} />
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{pageItems.map((p) => <PackageCard key={p.id} pkg={p} />)}</div>
            )}
          </div>
          {totalPages > 1 && (
            <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
              <button aria-label="Previous page" disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="flex h-10 w-10 items-center justify-center rounded-full border border-border-warm bg-white disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button key={i} onClick={() => setPage(i + 1)} aria-current={page === i + 1 ? "page" : undefined}
                  className={cn("h-10 w-10 rounded-full border text-sm font-semibold", page === i + 1 ? "border-burgundy bg-burgundy text-ivory" : "border-border-warm bg-white hover:border-burgundy")}>{i + 1}</button>
              ))}
              <button aria-label="Next page" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)} className="flex h-10 w-10 items-center justify-center rounded-full border border-border-warm bg-white disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
            </nav>
          )}
        </div>
      </div>
    </section>
  );
}
