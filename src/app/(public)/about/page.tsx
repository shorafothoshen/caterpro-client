"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, HandCoins, Star, Tags } from "lucide-react";
import { IMAGES } from "@/lib/constants";
import { DataNotice } from "@/components/ui/data-notice";
import { loadHomeStats, loadTestimonials } from "@/lib/api/home";
import type { HomeStats, Testimonial } from "@/lib/types/home";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";

const fadeUp = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { duration: 0.55 } };
const chefs = [
  { name: "Chef Rafiqul Islam", specialty: "Weddings & Biryani", meta: "Dhaka · 12 yrs experience", image: "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?q=80&w=700&auto=format&fit=crop" },
  { name: "Chef Nasrin Akter", specialty: "Family & Desserts", meta: "Chattogram · 10 yrs experience", image: "https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?q=80&w=700&auto=format&fit=crop" },
  { name: "Chef Tanvir Ahmed", specialty: "BBQ & Corporate", meta: "Sylhet · 9 yrs experience", image: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?q=80&w=700&auto=format&fit=crop" },
  { name: "Chef Sharmin Sultana", specialty: "Outdoor & Festive", meta: "Khulna · 11 yrs experience", image: "https://images.unsplash.com/photo-1606787366850-de6330128bfc?q=80&w=700&auto=format&fit=crop" },
];

export default function AboutPage() {
  const [homeStats, setHomeStats] = useState<HomeStats | null>(null);
  const [testimonials, setTestimonials] = useState<Testimonial[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const showError = (message: string) => setError((prev) => prev || message);
    loadHomeStats().then((result) => {
      if (result.ok) setHomeStats(result.data);
      else showError(result.error);
    }).catch(() => showError("Could not load platform statistics. Please try again."));
    loadTestimonials().then((result) => {
      if (result.ok) setTestimonials(result.data);
      else { setTestimonials([]); showError(result.error); }
    }).catch(() => { setTestimonials([]); showError("Could not load customer reviews. Please try again."); });
  }, []);
  const quote = testimonials?.[0] ?? null;
  const statsLoading = homeStats === null && !error;
  const statRows: [string, string][] = [
    [homeStats ? String(homeStats.completedEvents) : statsLoading ? "..." : "-", "Completed Events"],
    [homeStats ? String(homeStats.totalManagers) : statsLoading ? "..." : "-", "Verified Catering Partners"],
    [homeStats ? String(homeStats.totalCategories) : statsLoading ? "..." : "-", "Catering Categories"],
    [homeStats?.averageRating ? homeStats.averageRating.toFixed(1) : statsLoading ? "..." : "-", "Average Package Rating"],
  ];
  return (
    <>
      {error && <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 pt-6 sm:px-6 lg:px-8"><div className="flex-1"><DataNotice message={error} /></div><button onClick={() => window.location.reload()} className="rounded-full border border-border-warm bg-white px-4 py-2 text-sm font-semibold text-burgundy hover:border-burgundy">Retry</button></div>}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-14 pt-12 sm:px-6 lg:grid-cols-2 lg:px-8 lg:pt-20">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <h1 className="font-heading text-5xl font-semibold leading-[1.08] text-charcoal md:text-[60px]">Bringing Bangladesh together, <span className="italic text-burgundy">one feast</span> at a time</h1>
          <p className="mt-5 max-w-xl text-[17px] leading-8 text-muted-warm">CaterPro connects customers with verified catering businesses across Bangladesh - so every wedding, corporate event and family gathering feels personal, effortless and worth remembering.</p>
          <Link href="/packages"><Button className="mt-8 px-6 py-3.5">Explore Catering Services <ArrowRight className="h-4 w-4" /></Button></Link>
          <p className="mt-6 flex items-center gap-2 text-sm text-muted-warm"><span className="flex gap-0.5">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-saffron text-saffron" />)}</span><strong className="text-charcoal">{homeStats?.averageRating ? `${homeStats.averageRating.toFixed(1)}/5` : "-"}</strong> {homeStats ? `from ${homeStats.totalCustomers} registered hosts` : "from registered hosts"}</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7 }} className="relative mx-auto w-full max-w-[560px]">
          <Image src={IMAGES.hero} alt="Chefs serving a wedding buffet" width={1100} height={1300} priority className="arch ml-auto h-[500px] w-[82%] object-cover sm:h-[560px]" />
          <Image src="https://images.unsplash.com/photo-1589302168068-964664d93dc0?q=80&w=800&auto=format&fit=crop" alt="Biryani handi" width={700} height={800} className="arch absolute bottom-14 left-0 h-64 w-[46%] border-8 border-ivory object-cover shadow-xl sm:h-72" />
          <div className="absolute -bottom-4 right-2 rounded-3xl bg-white px-5 py-4 shadow-xl sm:right-8">
            <p className="font-heading text-lg font-semibold">Since 2021</p><p className="text-xs text-muted-warm">Made with pride in Bangladesh</p>
          </div>
        </motion.div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
        <motion.div {...fadeUp} className="grid grid-cols-2 gap-6 rounded-[32px] border border-border-warm bg-white px-6 py-9 text-center shadow-sm lg:grid-cols-4">
          {statRows.map(([value, label]) => (
            <div key={label}><p className="font-heading text-5xl font-semibold text-burgundy">{value}</p><p className="mt-1.5 text-sm text-muted-warm">{label}</p></div>
          ))}
        </motion.div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <motion.div {...fadeUp}>
          <SectionHeading title={<>Good food should bring people <span className="italic text-burgundy">closer</span></>}
            description="We started CaterPro with a simple belief - great catering should be easy to find, fair to book and joyful to share. These three promises guide every partner and every event we support." />
        </motion.div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            { icon: BadgeCheck, title: "Verified Quality", text: "Every caterer is background-checked, kitchen-inspected and quality-reviewed by our team before they join CaterPro." },
            { icon: Tags, title: "Transparent Pricing", text: "Clear per-person pricing with no hidden charges, ever. What you see is what you pay - simple and fair." },
            { icon: HandCoins, title: "Pay After Service", text: "Enjoy first, pay later. No advance payment stress - you only pay after your event is served." },
          ].map((v, i) => (
            <motion.div key={v.title} {...fadeUp} transition={{ duration: 0.5, delay: i * 0.08 }} className="rounded-3xl border border-border-warm bg-white p-8 text-center shadow-sm">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FBEED3] text-burgundy"><v.icon className="h-8 w-8" /></span>
              <h3 className="mt-5 font-heading text-2xl font-semibold">{v.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-warm">{v.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <motion.div {...fadeUp}><SectionHeading title={<>Meet Our <span className="italic text-burgundy">Partner Chefs</span></>} description="A few of the talented chefs and kitchens who make CaterPro events unforgettable, from Dhaka to Sylhet." /></motion.div>
        <div className="mt-10 grid grid-cols-2 gap-5 xl:grid-cols-4">
          {chefs.map((chef, i) => (
            <motion.article key={chef.name} {...fadeUp} transition={{ duration: 0.5, delay: i * 0.07 }} className="overflow-hidden rounded-3xl border border-border-warm bg-white text-center shadow-sm">
              <Image src={chef.image} alt={chef.name} width={700} height={800} className="arch-top h-64 w-full object-cover sm:h-72" />
              <div className="p-5"><h3 className="font-heading text-xl font-semibold">{chef.name}</h3><p className="mt-0.5 text-sm font-semibold text-burgundy">{chef.specialty}</p><p className="mt-1 text-xs text-muted-warm">{chef.meta}</p></div>
            </motion.article>
          ))}
        </div>
        <motion.blockquote {...fadeUp} className="mx-auto mt-16 max-w-3xl text-center">
          <p className="font-heading text-2xl italic leading-relaxed md:text-[28px]">{testimonials === null ? "Loading customer reviews..." : quote ? `“${quote.text}”` : "No customer reviews yet. Reviews will appear here after completed events."}</p>
          <footer className="mt-5"><p className="flex justify-center gap-0.5">{Array.from({ length: quote?.rating ?? 0 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-saffron text-saffron" />)}</p>
          <p className="mt-2 font-semibold">{quote?.name ?? "CaterPro hosts"}</p><p className="text-sm text-muted-warm">{quote?.event ?? "Reviews from verified bookings"}</p></footer>
        </motion.blockquote>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <motion.div {...fadeUp} className="grid overflow-hidden rounded-[32px] bg-saffron md:grid-cols-2">
          <div className="p-8 sm:p-12">
            <h2 className="font-heading text-4xl font-semibold leading-tight text-maroon-dark">Ready to plan your <span className="italic">next event?</span></h2>
            <p className="mt-3 max-w-md leading-7 text-maroon-dark/80">Explore verified menus, compare packages and book in minutes - pay only after your event.</p>
            <Link href="/packages"><Button className="mt-7 px-6 py-3">Explore Catering Services <ArrowRight className="h-4 w-4" /></Button></Link>
          </div>
          <Image src={IMAGES.banquet} alt="Elegant banquet table" width={1000} height={800} className="arch-top h-72 w-full object-cover md:h-full md:min-h-[340px]" />
        </motion.div>
      </section>
    </>
  );
}
