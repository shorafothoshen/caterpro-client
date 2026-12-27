"use client";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { bdt } from "@/lib/formatters";
import { SectionHeading } from "@/components/ui/section-heading";
import { fadeUp } from "@/components/home/fade-up";
import type { CateringPackage } from "@/lib/types/packages";

export function PriceAccordion({ priceRows }: { priceRows: CateringPackage[] | null }) {
  // undefined = untouched, so the first row is open by default.
  const [chosenRow, setOpenRow] = useState<string | null | undefined>(undefined);
  const openRow = chosenRow === undefined ? (priceRows?.[0]?.id ?? null) : chosenRow;

  return (
      <section className="mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8">
        <motion.div {...fadeUp}>
          <SectionHeading
            title={<>One fixed price, <span className="italic text-burgundy">per person</span></>}
            description="Every package shows its full per-person price upfront. Open a row to see what is included - the total is simply the price multiplied by your guest count."
          />
        </motion.div>
        <motion.div {...fadeUp} className="mt-12">
          {priceRows === null ? (
            <div className="space-y-0" aria-label="Loading package prices">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between border-t border-border-warm py-6 last:border-b">
                  <div className="h-6 w-56 animate-pulse rounded bg-[#F1E2CC]" />
                  <div className="h-6 w-28 animate-pulse rounded bg-[#F7EAD7]" />
                </div>
              ))}
            </div>
          ) : priceRows.length === 0 ? (
            <p className="border-y border-dashed border-border-warm px-6 py-14 text-center text-muted-warm">
              No packages yet. Package prices will appear here once catering partners add their packages.
            </p>
          ) : (
            <div>
              {priceRows.map((pkg, i) => {
                const open = openRow === pkg.id;
                return (
                  <div key={pkg.id} className="border-t border-border-warm last:border-b">
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setOpenRow(open ? null : pkg.id)}
                      className="flex w-full items-center gap-4 py-6 text-left sm:gap-6"
                    >
                      <span className="hidden font-heading text-lg font-semibold text-saffron sm:block">
                        0{i + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-heading text-2xl font-semibold text-charcoal">
                          {pkg.name}
                        </span>
                        <span className="mt-0.5 block text-sm text-muted-warm">
                          {pkg.category} · {pkg.businessName} · minimum {pkg.minGuests} guests
                        </span>
                      </span>
                      <span className="shrink-0 text-right">
                        <span className="block font-heading text-2xl font-semibold text-burgundy">
                          {bdt(pkg.pricePerPerson)}
                        </span>
                        <span className="block text-xs font-medium text-muted-warm">per person</span>
                      </span>
                      <ChevronDown
                        className={cn("h-5 w-5 shrink-0 text-burgundy transition-transform duration-300", open && "rotate-180")}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div
                          key="panel"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.35, ease: "easeInOut" }}
                          className="overflow-hidden"
                        >
                          <div className="grid gap-8 pb-8 sm:pl-12 md:grid-cols-2">
                            <div>
                              <p className="leading-7 text-muted-warm">{pkg.description}</p>
                              {pkg.additionalInfo ? (
                                <p className="mt-3 text-sm leading-6 text-muted-warm">{pkg.additionalInfo}</p>
                              ) : null}
                              <p className="mt-4 text-sm font-semibold text-charcoal">
                                {pkg.minGuests} guests = {bdt(pkg.pricePerPerson * pkg.minGuests)} total
                                <span className="font-normal text-muted-warm"> · pay after the event</span>
                              </p>
                              <Link
                                href={`/packages/${pkg.id}`}
                                className="mt-4 inline-flex items-center gap-1.5 font-semibold text-burgundy underline decoration-saffron decoration-2 underline-offset-4 hover:text-maroon-dark"
                              >
                                View Package <ArrowRight className="h-4 w-4" />
                              </Link>
                            </div>
                            <ul className="space-y-2.5">
                              {pkg.menuItems.slice(0, 5).map((item) => (
                                <li key={item.name} className="flex items-baseline gap-2 text-[15px]">
                                  <span className="font-medium text-charcoal">{item.name}</span>
                                  <span className="menu-dots flex-1" aria-hidden="true" />
                                  <span className="text-sm text-muted-warm">{item.foodCategory}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>
      </section>
  );
}
