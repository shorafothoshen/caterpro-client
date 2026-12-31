import { loadHomeStats } from "@/lib/api/home";
import { HeroCarousel } from "@/components/home/hero-carousel";

/* Hero with real rating stats. Rendered inside Suspense with a
 * stats-free hero as fallback, so the headline paints at once on a
 * cold visit and the rating fills in when the server answers. */
export async function HomeHero() {
  const statsResult = await loadHomeStats();
  return <HeroCarousel homeStats={statsResult.ok ? statsResult.data : null} />;
}
