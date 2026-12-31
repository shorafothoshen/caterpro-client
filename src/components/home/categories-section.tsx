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
        <div className="mt-12 grid auto-rows-fr grid-cols-2 items-stretch gap-4 md:grid-cols-3 xl:grid-cols-5">
          {categories.map((c, i) => (
            <motion.div key={c.id} {...fadeUp} transition={{ duration: 0.5, delay: i * 0.07 }} className="h-full">
              <Link
                href={`/packages?category=${c.name}`}
                className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border-warm bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
              >
                <Image src={c.image} alt={`${c.name} catering`} width={600} height={700} loading="lazy" quality={70} sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 20vw" className="arch-top h-56 w-full shrink-0 object-cover transition duration-500 group-hover:scale-105 sm:h-64" />
                <div className="flex min-h-26 flex-1 items-center justify-between gap-2 p-4">
                  <div className="min-w-0">
                    <h3 className="line-clamp-2 min-h-14 font-heading text-xl leading-7 font-semibold">{c.name}</h3>
                    <p className="text-xs text-muted-warm">{c.packageCount} packages</p>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border-warm text-burgundy transition group-hover:bg-burgundy group-hover:text-ivory">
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
