import { Suspense } from "react";
import { HeroCarousel } from "@/components/home/hero-carousel";
import { HomeHero } from "@/components/home/home-hero";
import { HomeDataSections } from "@/components/home/home-data-sections";
import { HomeSectionsSkeleton } from "@/components/home/home-sections-skeleton";
import { WhyChoose } from "@/components/home/why-choose";
import { PartnerCta } from "@/components/home/partner-cta";

export const revalidate = 300;

export default function HomePage() {
  return (
    <>
      <Suspense fallback={<HeroCarousel homeStats={null} />}>
        <HomeHero />
      </Suspense>
      <Suspense fallback={<HomeSectionsSkeleton />}>
        <HomeDataSections />
      </Suspense>
      <WhyChoose />
      <PartnerCta />
    </>
  );
}
