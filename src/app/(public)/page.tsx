"use client";
import { useEffect, useMemo, useState } from "react";
import { loadPackages } from "@/lib/api/packages";
import { loadCategories } from "@/lib/api/categories";
import { loadHomeStats, loadTestimonials } from "@/lib/api/home";
import { DataNotice } from "@/components/ui/data-notice";
import { HeroCarousel } from "@/components/home/hero-carousel";
import { StatsBand } from "@/components/home/stats-band";
import { CategoriesSection } from "@/components/home/categories-section";
import { FeaturedPackages } from "@/components/home/featured-packages";
import { PriceAccordion } from "@/components/home/price-accordion";
import { HowItWorks } from "@/components/home/how-it-works";
import { WhyChoose } from "@/components/home/why-choose";
import { PartnerCta } from "@/components/home/partner-cta";
import type { Category, CateringPackage } from "@/lib/types/packages";
import type { HomeStats, Testimonial } from "@/lib/types/home";

/*
 * Home page: this file only loads data and puts the sections together.
 * Each section is its own component in src/components/home/.
 */
export default function HomePage() {
  const [packages, setPackages] = useState<CateringPackage[] | null>(null);
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [homeStats, setHomeStats] = useState<HomeStats | null>(null);
  const [testimonials, setTestimonials] = useState<Testimonial[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const showError = (message: string) => setError((prev) => prev || message);
    loadPackages().then((result) => {
      if (result.ok) setPackages(result.data);
      else { setPackages([]); showError(result.error); }
    }).catch(() => { setPackages([]); showError("Could not load packages. Please try again."); });
    loadCategories().then((result) => {
      if (result.ok) setCategories(result.data);
      else { setCategories([]); showError(result.error); }
    }).catch(() => { setCategories([]); showError("Could not load categories. Please try again."); });
    loadHomeStats().then((result) => {
      if (result.ok) setHomeStats(result.data);
      else showError(result.error);
    }).catch(() => showError("Could not load platform statistics. Please try again."));
    loadTestimonials().then((result) => {
      if (result.ok) setTestimonials(result.data);
      else { setTestimonials([]); showError(result.error); }
    }).catch(() => { setTestimonials([]); showError("Could not load customer reviews. Please try again."); });
  }, []);

  const featured = useMemo(() => {
    if (!packages) return null;
    const picked = packages.filter((p) => p.isFeatured);
    return (picked.length ? picked : packages).slice(0, 3);
  }, [packages]);

  /* One representative package per category for the per-person price list. */
  const priceRows = useMemo(() => {
    if (!packages) return null;
    const rows = (categories ?? [])
      .map((c) => {
        const inCategory = packages.filter((p) => p.category === c.name);
        return inCategory.find((p) => p.isFeatured) ?? inCategory[0];
      })
      .filter((p): p is CateringPackage => Boolean(p));
    return rows.length ? rows : packages.slice(0, 5);
  }, [packages, categories]);

  return (
    <>
      {error && <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 pt-6 sm:px-6 lg:px-8"><div className="flex-1"><DataNotice message={error} /></div><button onClick={() => window.location.reload()} className="rounded-full border border-border-warm bg-white px-4 py-2 text-sm font-semibold text-burgundy hover:border-burgundy">Retry</button></div>}
      <HeroCarousel homeStats={homeStats} />
      <StatsBand homeStats={homeStats} />
      {categories === null ? (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8" aria-label="Loading categories">
          <div className="mx-auto h-10 w-72 animate-pulse rounded bg-[#F1E2CC]" />
          <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="arch-top h-64 animate-pulse bg-[#F7EAD7]" />)}</div>
        </section>
      ) : <CategoriesSection categories={categories} />}
      <FeaturedPackages featured={featured} />
      <PriceAccordion priceRows={priceRows} />
      {testimonials === null ? (
        <section className="mx-auto max-w-3xl px-4 py-20 text-center" aria-label="Loading customer reviews">
          <div className="mx-auto h-8 w-64 animate-pulse rounded bg-[#F1E2CC]" />
          <div className="mx-auto mt-6 h-20 w-full animate-pulse rounded-3xl bg-[#F7EAD7]" />
        </section>
      ) : <HowItWorks testimonials={testimonials} />}
      <WhyChoose />
      <PartnerCta />
    </>
  );
}
