"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowRight, CalendarCheck2, Check, ChevronLeft, ChevronRight, ClipboardList, HandCoins, Search, Star } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { fadeUp } from "@/components/home/fade-up";
import type { Testimonial } from "@/lib/types/home";

export function HowItWorks({ testimonials }: { testimonials: Testimonial[] }) {
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  // Step-by-step journey animation: one step lights up at a time and the
  // line fills toward the next, so visitors see the order to follow.
  const [activeStep, setActiveStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const stepsRef = useRef<HTMLDivElement>(null);
  const stepsInView = useInView(stepsRef, { amount: 0.4 });
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    if (!stepsInView || paused || reduceMotion) return;
    const timer = setInterval(() => setActiveStep((step) => (step + 1) % 4), 1800);
    return () => clearInterval(timer);
  }, [stepsInView, paused, reduceMotion]);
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
          <div
            ref={stepsRef}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className="relative mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4"
          >
            <span className="absolute left-[12.5%] right-[12.5%] top-9 hidden h-0.5 bg-border-warm lg:block" aria-hidden="true" />
            <motion.span
              className="absolute left-[12.5%] top-9 hidden h-0.5 origin-left bg-saffron lg:block"
              aria-hidden="true"
              animate={{ width: `${(activeStep / 3) * 75}%` }}
              transition={{ duration: reduceMotion ? 0 : 0.7, ease: "easeInOut" }}
            />
            {[
              { icon: Search, title: "Explore packages", text: "Browse packages, compare fixed per-person prices and find your perfect fit." },
              { icon: ClipboardList, title: "Submit requirements", text: "Tell us your date, guests, venue and preferences." },
              { icon: CalendarCheck2, title: "Confirm booking", text: "The catering manager reviews your request and confirms the event." },
              { icon: HandCoins, title: "Enjoy and pay after service", text: "Relax and enjoy your event. Pay the full amount only after the service." },
            ].map((step, i) => {
              const active = i === activeStep;
              const done = i < activeStep;
              return (
              <motion.button
                type="button"
                key={step.title}
                onClick={() => setActiveStep(i)}
                aria-label={`Step ${i + 1}: ${step.title}`}
                aria-current={active ? "step" : undefined}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
                className="relative cursor-pointer text-center"
              >
                <motion.span
                  animate={{ scale: active && !reduceMotion ? 1.12 : 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 18 }}
                  className={`relative z-10 mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full border shadow-sm transition-colors duration-500 ${active ? "border-burgundy bg-burgundy text-ivory ring-8 ring-saffron/25" : done ? "border-saffron bg-[#FBEED3] text-burgundy" : "border-border-warm bg-white text-burgundy"}`}
                >
                  {done ? <Check className="h-8 w-8" /> : <step.icon className="h-8 w-8" />}
                  {active && !reduceMotion ? (
                    <motion.span
                      className="absolute inset-0 rounded-full border-2 border-saffron"
                      aria-hidden="true"
                      animate={{ scale: [1, 1.35], opacity: [0.7, 0] }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: "easeOut" }}
                    />
                  ) : null}
                </motion.span>
                {i < 3 ? (
                  <motion.span
                    aria-hidden="true"
                    animate={active && !reduceMotion ? { x: [0, 6, 0], opacity: 1 } : { x: 0, opacity: 0.35 }}
                    transition={{ duration: 0.9, repeat: active && !reduceMotion ? Infinity : 0 }}
                    className="absolute right-[-14px] top-9 z-10 hidden -translate-y-1/2 text-saffron lg:block"
                  >
                    <ArrowRight className="h-5 w-5" />
                  </motion.span>
                ) : null}
                <h3 className={`mt-4 font-heading text-xl font-semibold transition-colors duration-500 ${active ? "text-burgundy" : "text-charcoal"}`}>{step.title}</h3>
                <span className={`mx-auto mt-2 block h-0.5 rounded-full bg-saffron transition-all duration-500 ${active ? "w-12" : "w-0"}`} aria-hidden="true" />
                <p className={`mx-auto mt-2 max-w-[240px] text-sm leading-6 transition-opacity duration-500 ${active ? "text-charcoal opacity-100" : "text-muted-warm opacity-75"}`}>{step.text}</p>
              </motion.button>
              );
            })}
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
