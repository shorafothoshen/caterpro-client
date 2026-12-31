"use client";
import Image from "next/image";
import Link from "next/link";
import { Star, Users } from "lucide-react";
import { bdt } from "@/lib/formatters";
import type { CateringPackage } from "@/lib/types/packages";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
export function PackageCard({ pkg }: { pkg: CateringPackage }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-border-warm bg-white shadow-[0_10px_35px_rgba(69,19,28,0.06)] transition hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(69,19,28,0.12)]">
      <div className="relative">
        <Image src={pkg.image} alt={pkg.name} width={800} height={520} loading="lazy" quality={70} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="arch-top h-52 w-full object-cover" />
        <Badge className="absolute bottom-3 left-4 bg-saffron font-bold text-maroon-dark">{pkg.category}</Badge>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-heading text-[22px] font-semibold leading-snug text-charcoal">{pkg.name}</h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-muted-warm">{pkg.description}</p>
        <div className="mt-3 flex items-center justify-between text-sm text-muted-warm">
          <span className="inline-flex items-center gap-1.5"><Users className="h-4 w-4" /> Minimum {pkg.minGuests} guests</span>
          <span className="inline-flex items-center gap-1 font-semibold text-charcoal"><Star className="h-4 w-4 fill-saffron text-saffron" /> {pkg.rating.toFixed(1)} <span className="font-normal text-muted-warm">({pkg.totalReviews})</span></span>
        </div>
        <div className="mt-4 flex items-end justify-between gap-3 border-t border-border-warm pt-4 mt-auto">
          <p className="font-heading text-xl font-semibold text-burgundy">{bdt(pkg.pricePerPerson)} <span className="font-sans text-xs font-medium text-muted-warm">/ person</span></p>
          <Link href={`/packages/${pkg.id}`}><Button variant="outline" className="px-4 py-2">View Details</Button></Link>
        </div>
      </div>
    </article>
  );
}
