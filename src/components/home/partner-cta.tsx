"use client";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { IMAGES } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { fadeUp } from "@/components/home/fade-up";

export function PartnerCta() {
  return (
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-4 sm:px-6 lg:px-8">
        <motion.div {...fadeUp} className="grid overflow-hidden rounded-[32px] bg-saffron md:grid-cols-2">
          <div className="p-8 sm:p-12">
            <h2 className="font-heading text-4xl font-semibold leading-tight text-maroon-dark">
              Are you a catering business?<br />Join CaterPro
            </h2>
            <p className="mt-3 max-w-md leading-7 text-maroon-dark/80">
              Grow your business, reach more customers and manage bookings easily - with zero hassle.
            </p>
            <Link href="/register">
              <Button className="mt-7 px-6 py-3">
                Become a Partner <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
          <Image src={IMAGES.chef} alt="Chef preparing a dish" width={1000} height={800} loading="lazy" quality={70} sizes="(max-width: 768px) 100vw, 50vw" className="arch-top h-72 w-full object-cover md:h-full md:min-h-[360px]" />
        </motion.div>
      </section>
  );
}
