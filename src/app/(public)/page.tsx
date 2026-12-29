import Link from "next/link";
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

/*
 * Home page: data loads on the server in parallel (one round trip,
 * cached 60s in lib/core/helpers), then sections render together.
 * Before this the browser fired four separate server-action calls
 * after mount, so every section waited on its own request.
 */
export const revalidate = 60;

export default async function HomePage() {
  const [packagesResult, categoriesResult, statsResult, testimonialsResult] =
    await Promise.all([
      loadPackages(),
      loadCategories(),
      loadHomeStats(),
      loadTestimonials(),
    ]);

  const packages = packagesResult.ok ? packagesResult.data : [];
  const categories = categoriesResult.ok ? categoriesResult.data : [];
  const homeStats = statsResult.ok ? statsResult.data : null;
  const testimonials = testimonialsResult.ok ? testimonialsResult.data : [];
  const error =
    (!packagesResult.ok && packagesResult.error) ||
    (!categoriesResult.ok && categoriesResult.error) ||
    (!statsResult.ok && statsResult.error) ||
    (!testimonialsResult.ok && testimonialsResult.error) ||
    "";

  const picked = packages.filter((p) => p.isFeatured);
  const featured = (picked.length ? picked : packages).slice(0, 3);

  /* One representative package per category for the per-person price list. */
  const rows = categories
    .map((c) => {
      const inCategory = packages.filter((p) => p.category === c.name);
      return inCategory.find((p) => p.isFeatured) ?? inCategory[0];
    })
    .filter((p): p is (typeof packages)[number] => Boolean(p));
  const priceRows = rows.length ? rows : packages.slice(0, 5);

  return (
    <>
      {error && (
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 pt-6 sm:px-6 lg:px-8">
          <div className="flex-1"><DataNotice message={error} /></div>
          <Link href="/" className="rounded-full border border-border-warm bg-white px-4 py-2 text-sm font-semibold text-burgundy hover:border-burgundy">Retry</Link>
        </div>
      )}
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
