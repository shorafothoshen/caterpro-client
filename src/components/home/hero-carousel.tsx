"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, BadgeCheck, ShieldCheck, Star, Tags } from "lucide-react";
import { IMAGES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { HomeStats } from "@/lib/types/home";

/* Centered carousel hero slides - existing project imagery. */
const HERO_SLIDES = [
  { src: IMAGES.hero, alt: "Elegant wedding banquet buffet", caption: "Weddings & walimas" },
  { src: IMAGES.banquet, alt: "Banquet hall set for a celebration dinner", caption: "Grand celebrations" },
  { src: IMAGES.table, alt: "Fine dining table setting for a corporate event", caption: "Corporate dining" },
];

export function HeroCarousel({ homeStats }: { homeStats: HomeStats | null }) {
  const [slide, setSlide] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const reduceMotion = useReducedMotion();

  /* Auto-advance the hero carousel (~4.5s), pausing on hover/focus. */
  useEffect(() => {
    if (heroPaused || reduceMotion) return;
    const timer = setInterval(() => setSlide((s) => (s + 1) % HERO_SLIDES.length), 4500);
    return () => clearInterval(timer);
  }, [heroPaused, reduceMotion]);

  return (
      <section
        className="relative flex min-h-[calc(100svh-72px)] items-center justify-center overflow-hidden bg-maroon-dark"
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
        onFocus={() => setHeroPaused(true)}
        onBlur={() => setHeroPaused(false)}
        aria-label="CaterPro introduction"
      >
        <AnimatePresence mode="sync">
          <motion.div
            key={slide}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 1.1, ease: "easeInOut" }}
          >
            <motion.div
              className="absolute inset-0"
              initial={{ scale: reduceMotion ? 1 : 1.08 }}
              animate={{ scale: 1 }}
              transition={{ duration: 5.5, ease: "easeOut" }}
            >
              <Image
                src={HERO_SLIDES[slide].src}
                alt={HERO_SLIDES[slide].alt}
                fill
                priority={slide === 0}
                fetchPriority={slide === 0 ? "high" : "low"}
                quality={70}
                sizes="100vw"
                className="object-cover"
              />
            </motion.div>
          </motion.div>
        </AnimatePresence>
        {/* Burgundy-tinted overlay: background stays clearly visible. */}
        <div className="absolute inset-0 bg-[#2a0d12]/55" aria-hidden="true" />

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="relative z-10 mx-auto max-w-4xl px-4 py-24 text-center sm:px-6"
        >
          <svg viewBox="0 0 48 32" className="mx-auto h-9 w-14" fill="none" aria-hidden="true">
            <path d="M6 26a18 15 0 0 1 36 0" stroke="#FFF8EE" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="24" cy="8" r="2.4" fill="#E9A13B" />
            <path d="M3 29h42" stroke="#E9A13B" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
          <h1 className="mt-6 font-heading text-5xl font-semibold leading-[1.05] text-ivory md:text-7xl">
            Great events begin with <span className="italic text-saffron">great food</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-[17px] leading-8 text-ivory/85">
            Weddings, birthdays, corporate lunches and family gatherings - book verified
            catering partners across Bangladesh at a fixed price per person, and pay only
            after the service is complete.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link href="/packages">
              <Button variant="saffron" className="px-7 py-3.5 text-[15px]">
                Explore Packages <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="#how-it-works">
              <Button className="border border-ivory/60 bg-transparent px-7 py-3.5 text-[15px] text-ivory hover:bg-ivory hover:text-maroon-dark">
                How Booking Works
              </Button>
            </Link>
          </div>
          <div className="mx-auto mt-10 flex max-w-2xl flex-wrap items-center justify-center gap-x-7 gap-y-2.5 border-t border-ivory/25 pt-6 text-sm font-medium text-ivory">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-saffron" /> Pay after service
            </span>
            <span className="inline-flex items-center gap-2">
              <BadgeCheck className="h-4 w-4 text-saffron" /> Verified partners
            </span>
            <span className="inline-flex items-center gap-2">
              <Tags className="h-4 w-4 text-saffron" /> Fixed price per person
            </span>
            <span className="inline-flex items-center gap-2">
              <Star className="h-4 w-4 fill-saffron text-saffron" />{" "}
              {homeStats?.averageRating
                ? `${homeStats.averageRating.toFixed(1)}/5 from ${homeStats.totalCustomers.toLocaleString()} registered hosts`
                : "Rated by real CaterPro hosts"}
            </span>
          </div>
        </motion.div>

        <p className="absolute bottom-7 left-6 z-10 hidden font-heading text-lg italic text-ivory/85 md:block lg:left-10">
          {HERO_SLIDES[slide].caption}
        </p>
        <div className="absolute bottom-7 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2.5">
          {HERO_SLIDES.map((s, i) => (
            <button
              key={s.caption}
              type="button"
              aria-label={`Show slide ${i + 1}: ${s.caption}`}
              aria-current={i === slide}
              onClick={() => setSlide(i)}
              className={cn(
                "h-[3px] rounded-full transition-all duration-500",
                i === slide ? "w-12 bg-saffron" : "w-7 bg-ivory/40 hover:bg-ivory/70",
              )}
            />
          ))}
        </div>
      </section>
  );
}
