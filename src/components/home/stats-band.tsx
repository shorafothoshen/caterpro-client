"use client";
import { motion } from "framer-motion";
import { cn, demoMode } from "@/lib/utils";
import { fadeUp } from "@/components/home/fade-up";
import type { HomeStats } from "@/lib/types/home";

const STATS = [
  { value: "2,500+", label: "Happy hosts served" },
  { value: "500+", label: "Events every month" },
  { value: "5", label: "Catering categories" },
  { value: "4.9/5", label: "Average host rating" },
];

export function StatsBand({ homeStats }: { homeStats: HomeStats | null }) {
  return (
      <section className="border-b border-border-warm" aria-label="CaterPro in numbers">
        <div className="mx-auto grid max-w-7xl grid-cols-2 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
          {(demoMode() ? STATS : [
            { value: homeStats ? homeStats.totalCustomers.toLocaleString() : "-", label: "Registered hosts" },
            { value: homeStats ? homeStats.completedEvents.toLocaleString() : "-", label: "Completed events" },
            { value: homeStats ? String(homeStats.totalCategories) : "-", label: "Catering categories" },
            { value: homeStats?.averageRating ? `${homeStats.averageRating.toFixed(1)}/5` : "-", label: "Average package rating" },
          ]).map((stat, i) => (
            <motion.div
              key={stat.label}
              {...fadeUp}
              transition={{ duration: 0.5, delay: i * 0.07 }}
              className={cn(
                "px-4 py-9 text-center",
                i > 0 && "border-l border-border-warm",
                i >= 2 && "max-lg:border-t max-lg:border-border-warm",
                i === 2 && "max-lg:border-l-0",
              )}
            >
              <p className="font-heading text-4xl font-semibold text-burgundy md:text-[44px]">{stat.value}</p>
              <p className="mt-1.5 text-sm text-muted-warm">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>
  );
}
