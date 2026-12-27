"use client";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { fadeUp } from "@/components/home/fade-up";
import type { Category } from "@/lib/types/packages";

export function CategoriesSection({ categories }: { categories: Category[] }) {
  return (
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <motion.div {...fadeUp}>
          <SectionHeading
            title={<>Popular Catering <span className="italic text-burgundy">Categories</span></>}
            description="Choose the perfect catering style for your occasion, curated from our top-rated partners."
          />
        </motion.div>
        {categories.length === 0 && (
          <p className="mt-12 rounded-3xl border border-dashed border-border-warm bg-white px-6 py-14 text-center text-muted-warm">
            No categories yet. Categories added by the admin will appear here.
          </p>
        )}
        <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
          {categories.map((c, i) => (
            <motion.div key={c.id} {...fadeUp} transition={{ duration: 0.5, delay: i * 0.07 }}>
              <Link
                href={`/packages?category=${c.name}`}
                className="group block overflow-hidden rounded-3xl border border-border-warm bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
              >
                <Image src={c.image} alt={`${c.name} catering`} width={600} height={700} className="arch-top h-56 w-full object-cover transition duration-500 group-hover:scale-105 sm:h-64" />
                <div className="flex items-center justify-between p-4">
                  <div>
                    <h3 className="font-heading text-xl font-semibold">{c.name}</h3>
                    <p className="text-xs text-muted-warm">{c.packageCount} packages</p>
                  </div>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-border-warm text-burgundy transition group-hover:bg-burgundy group-hover:text-ivory">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>
  );
}
