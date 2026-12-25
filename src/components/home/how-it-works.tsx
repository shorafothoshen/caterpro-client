"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { CalendarCheck2, ChevronLeft, ChevronRight, ClipboardList, HandCoins, Search, Star } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { fadeUp } from "@/components/home/fade-up";
import type { Testimonial } from "@/types";

export function HowItWorks({ testimonials }: { testimonials: Testimonial[] }) {
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const t = testimonials.length ? testimonials[testimonialIndex % testimonials.length] : null;

  return (
      <section id="how-it-works" className="border-t border-border-warm">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <motion.div {...fadeUp}>
            <SectionHeading
              title={<>How CaterPro <span className="italic text-burgundy">Works</span></>}
              description="Book delicious catering in four easy steps - no hidden costs, no last-minute hassle."
            />
          </motion.div>
          <div className="relative mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <span className="absolute left-0 right-0 top-9 hidden border-t border-border-warm lg:block" aria-hidden="true" />
            {[
              { icon: Search, title: "Explore packages", text: "Browse packages, compare fixed per-person prices and find your perfect fit." },
              { icon: ClipboardList, title: "Submit requirements", text: "Tell us your date, guests, venue and preferences." },
              { icon: CalendarCheck2, title: "Confirm booking", text: "The catering manager reviews your request and confirms the event." },
              { icon: HandCoins, title: "Enjoy and pay after service", text: "Relax and enjoy your event. Pay the full amount only after the service." },
            ].map((step, i) => (
              <motion.div key={step.title} {...fadeUp} transition={{ duration: 0.5, delay: i * 0.08 }} className="relative text-center">
                <span className="font-heading text-lg font-semibold text-saffron">0{i + 1}</span>
                <span className="relative z-10 mx-auto mt-1 flex h-[72px] w-[72px] items-center justify-center rounded-full border border-border-warm bg-white text-burgundy shadow-sm">
                  <step.icon className="h-8 w-8" />
                </span>
                <h3 className="mt-4 font-heading text-xl font-semibold">{step.title}</h3>
                <p className="mx-auto mt-1.5 max-w-[240px] text-sm leading-6 text-muted-warm">{step.text}</p>
              </motion.div>
            ))}
          </div>

          {/* Testimonial */}
          <motion.div {...fadeUp} className="mx-auto mt-20 max-w-3xl border-t border-border-warm pt-14 text-center">
            <p className="font-heading text-6xl leading-none text-saffron" aria-hidden="true">&ldquo;</p>
            {t ? <p className="mt-2 font-heading text-2xl italic leading-relaxed text-charcoal md:text-[28px]">{t.text}</p>
            : <p className="mt-2 font-heading text-2xl italic leading-relaxed text-charcoal md:text-[28px]">Customer reviews will appear here after completed events.</p>}
            <div className="mt-6 flex items-center justify-center gap-4">
              <button
                aria-label="Previous testimonial"
                onClick={() => testimonials.length && setTestimonialIndex((q) => (q - 1 + testimonials.length) % testimonials.length)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-border-warm bg-white hover:border-burgundy"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div>
                <p className="flex justify-center gap-0.5">
                  {Array.from({ length: t?.rating ?? 0 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-saffron text-saffron" />
                  ))}
                </p>
                <p className="mt-1 font-semibold">{t?.name ?? "CaterPro hosts"}</p>
                <p className="text-sm text-muted-warm">{t?.event ?? "Reviews from verified bookings"}</p>
              </div>
              <button
                aria-label="Next testimonial"
                onClick={() => testimonials.length && setTestimonialIndex((q) => (q + 1) % testimonials.length)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-border-warm bg-white hover:border-burgundy"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        </div>
      </section>
  );
}
