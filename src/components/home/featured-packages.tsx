"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { PackageCard } from "@/components/packages/package-card";
import { PackageSkeletonGrid } from "@/components/packages/package-skeleton-grid";
import { fadeUp } from "@/components/home/fade-up";
import type { CateringPackage } from "@/lib/types/packages";

export function FeaturedPackages({ featured }: { featured: CateringPackage[] | null }) {
  return (
      <section className="border-y border-border-warm bg-[#FDF1DE]/70 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="relative">
            <SectionHeading
              title={<>Featured Catering <span className="italic text-burgundy">Packages</span></>}
              description="Handpicked menus from our most loved partners. Transparent pricing, generous portions."
            />
            <Link href="/packages" className="mt-4 inline-flex items-center gap-1 font-semibold text-burgundy hover:underline lg:absolute lg:right-0 lg:top-4 lg:mt-0">
              View All Packages <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
          <div className="mt-12">
            {featured === null ? (
              <PackageSkeletonGrid count={3} />
            ) : featured.length === 0 ? (
              <p className="rounded-3xl border border-dashed border-border-warm bg-white px-6 py-14 text-center text-muted-warm">
                No featured packages yet. Packages added by our catering partners will appear here.
              </p>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {featured.map((p) => <PackageCard key={p.id} pkg={p} />)}
              </div>
            )}
          </div>
        </div>
      </section>
  );
}
