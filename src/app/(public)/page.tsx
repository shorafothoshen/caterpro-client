"use client";
import { useEffect, useMemo, useState } from "react";
import { fetchPackages } from "@/lib/api/packages";
import { loadCategories } from "@/lib/api/categories";
import { loadHomeStats, loadTestimonials } from "@/lib/api/home";
import { categories as demoCategories, testimonials as demoTestimonials } from "@/lib/demo-data";
import { demoMode } from "@/lib/utils";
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
  const [categories, setCategories] = useState<Category[]>(demoMode() ? demoCategories : []);
  const [homeStats, setHomeStats] = useState<HomeStats | null>(null);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(demoMode() ? demoTestimonials : []);

  useEffect(() => {
    fetchPackages().then(setPackages).catch(() => setPackages([]));
    loadCategories().then((result) => {
      if (result.ok) setCategories(result.data);
      else if (result.fallback && demoMode()) setCategories(demoCategories);
      else setCategories([]);
    }).catch(() => setCategories(demoMode() ? demoCategories : []));
    loadHomeStats().then((result) => {
      if (result.ok) setHomeStats(result.data);
    }).catch(() => {});
    loadTestimonials().then((result) => {
      if (result.ok) setTestimonials(result.data);
      else if (result.fallback && demoMode()) setTestimonials(demoTestimonials);
      else setTestimonials([]);
    }).catch(() => setTestimonials(demoMode() ? demoTestimonials : []));
  }, []);

  const featured = useMemo(() => {
    if (!packages) return null;
    const picked = packages.filter((p) => p.isFeatured);
    return (picked.length ? picked : packages).slice(0, 3);
  }, [packages]);

  /* One representative package per category for the per-person price list. */
  const priceRows = useMemo(() => {
    if (!packages) return null;
    const rows = categories
      .map((c) => {
        const inCategory = packages.filter((p) => p.category === c.name);
        return inCategory.find((p) => p.isFeatured) ?? inCategory[0];
      })
      .filter((p): p is CateringPackage => Boolean(p));
    return rows.length ? rows : packages.slice(0, 5);
  }, [packages, categories]);

  return (
    <>
      <HeroCarousel homeStats={homeStats} />
      <StatsBand homeStats={homeStats} />
      <CategoriesSection categories={categories} />
      <FeaturedPackages featured={featured} />
      <PriceAccordion priceRows={priceRows} />
      <HowItWorks testimonials={testimonials} />
      <WhyChoose />
      <PartnerCta />
    </>
  );
}
