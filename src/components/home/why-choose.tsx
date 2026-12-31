"use client";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, HandCoins, MapPin, ShieldCheck, Tags } from "lucide-react";
import { IMAGES } from "@/lib/constants";
import { fadeUp } from "@/components/home/fade-up";

export function WhyChoose() {
  return (
      <section className="border-t border-border-warm">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <motion.div {...fadeUp} className="relative mx-auto w-full max-w-[520px]">
            <Image
              src={IMAGES.banquet}
              alt="Banquet table prepared by a CaterPro partner"
              width={1100}
              height={1300}
              loading="lazy"
              quality={70}
              sizes="(max-width: 1024px) 100vw, 520px"
              className="arch h-[480px] w-full object-cover sm:h-[560px]"
            />
            <Image
              src={IMAGES.heroSmall}
              alt="Traditional desserts served at a CaterPro event"
              width={600}
              height={700}
              loading="lazy"
              quality={70}
              sizes="220px"
              className="arch absolute -bottom-6 -right-2 hidden h-56 w-[42%] border-8 border-ivory object-cover shadow-xl sm:block"
            />
          </motion.div>
          <motion.div {...fadeUp}>
            <h2 className="font-heading text-4xl font-semibold leading-tight text-charcoal md:text-[40px]">
              Why Choose <span className="italic text-burgundy">CaterPro</span>
            </h2>
            <p className="mt-3 max-w-xl leading-7 text-muted-warm">
              We make catering simple, reliable and memorable - for hosts and catering partners alike.
            </p>
            <ul className="mt-8">
              {[
                { icon: BadgeCheck, title: "Verified Partners", text: "Every caterer is background-checked and quality reviewed." },
                { icon: HandCoins, title: "Pay After Service", text: "Enjoy first, pay later. No advance payment stress." },
                { icon: Tags, title: "Transparent Pricing", text: "Clear fixed per-person pricing. No hidden charges, ever." },
                { icon: ShieldCheck, title: "Dedicated Support", text: "Our team is with you from booking to event day." },
                { icon: MapPin, title: "Across Bangladesh", text: "Catering partners in Dhaka, Chattogram, Sylhet & more." },
              ].map((f) => (
                <li key={f.title} className="flex gap-4 border-t border-border-warm py-5 last:border-b">
                  <f.icon className="mt-0.5 h-7 w-7 shrink-0 text-burgundy" />
                  <div>
                    <h3 className="font-heading text-lg font-semibold text-charcoal">{f.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-muted-warm">{f.text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <Link href="/packages">
              <Button className="mt-8 px-6 py-3">
                Explore Services <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
  );
}
