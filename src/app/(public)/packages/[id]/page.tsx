"use client";
import Image from "next/image";
import Link from "next/link";
import { use, useEffect, useState, type FormEvent } from "react";
import { BadgeCheck, Camera, ChefHat, Clock, Heart, MapPin, Minus, Plus, ShieldCheck, Sparkles, Star, Truck, Users, UtensilsCrossed } from "lucide-react";
import { createBookingRequest } from "@/lib/actions/bookings";
import { fetchPackage } from "@/lib/api/packages";
import { cn } from "@/lib/utils";
import { bdt } from "@/lib/formatters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/use-toast";
import type { CateringPackage, FoodCategory } from "@/lib/types/packages";

const TABS: FoodCategory[] = ["Appetizer", "Main Course", "Dessert", "Beverage"];

export default function PackageDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { toast } = useToast();
  const [pkg, setPkg] = useState<CateringPackage | null | undefined>(undefined);
  const [activeImage, setActiveImage] = useState(0);
  const [tab, setTab] = useState<FoodCategory>("Main Course");
  const [guests, setGuests] = useState(100);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ eventDate: "", location: "", specialInstructions: "" });

  useEffect(() => {
    fetchPackage(id).then((p) => { setPkg(p); if (p) setGuests(Math.max(100, p.minGuests)); }).catch(() => setPkg(null));
  }, [id]);

  if (pkg === undefined) return (
    <section className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.6fr_1fr] lg:px-8">
      <div className="space-y-4"><div className="arch h-[420px] animate-pulse bg-[#F1E2CC]" /><div className="h-10 w-1/2 animate-pulse rounded bg-[#F1E2CC]" /><div className="h-4 w-full animate-pulse rounded bg-[#F7EAD7]" /></div>
      <div className="h-96 animate-pulse rounded-3xl bg-[#F1E2CC]" />
    </section>
  );
  if (!pkg) return (
    <section className="mx-auto max-w-4xl px-4 py-16">
      <EmptyState title="Package not found" message="This catering package may have been removed or is no longer available."
        action={<Link href="/packages"><Button>Browse all packages</Button></Link>} />
    </section>
  );

  const total = pkg.pricePerPerson * guests;
  const menuItems = pkg.menuItems.filter((m) => m.foodCategory === tab);

  async function submitBooking(e: FormEvent) {
    e.preventDefault();
    if (!pkg) return;
    if (guests < pkg.minGuests) { toast({ title: "Guest count too low", description: `This package needs at least ${pkg.minGuests} guests.`, variant: "error" }); return; }
    setSubmitting(true);
    const result = await createBookingRequest({ packageId: pkg.id, guestCount: guests, ...form });
    setSubmitting(false);
    if (!result.ok) {
      // Real server error (or not logged in with demo mode off): keep the
      // modal open so the customer can fix the problem and try again.
      toast({ title: "Booking request failed", description: result.error, variant: "error" });
      return;
    }
    setBookingOpen(false);
    toast({
      title: "Booking request sent",
      description: result.demo
        ? "Demo mode preview: nothing was sent to a server. Log in with the server running to send a real request."
        : "Your request is saved. The catering manager will review and confirm it from their dashboard.",
      variant: "success",
    });
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <nav className="flex items-center gap-2 text-sm text-muted-warm" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-burgundy">Home</Link><span>/</span>
        <Link href="/packages" className="hover:text-burgundy">Packages</Link><span>/</span>
        <span className="font-semibold text-burgundy">{pkg.name}</span>
      </nav>

      <div className="mt-6 grid items-start gap-10 lg:grid-cols-[1.65fr_1fr]">
        <div>
          <div className="relative">
            <Image src={pkg.images[activeImage] ?? pkg.image} alt={pkg.name} width={1400} height={900} priority className="arch h-[340px] w-full object-cover sm:h-[460px]" />
            <Badge className="absolute right-5 top-16 bg-white/95 text-burgundy shadow"><Heart className="h-3.5 w-3.5 fill-burgundy" /> Popular Package</Badge>
            <Badge className="absolute bottom-5 left-5 bg-maroon-dark/80 text-ivory"><Camera className="h-3.5 w-3.5" /> {activeImage + 1} / {pkg.images.length}</Badge>
          </div>
          <div className="mt-4 grid grid-cols-4 gap-3">
            {pkg.images.map((src, i) => (
              <button key={i} onClick={() => setActiveImage(i)} aria-label={`Show photo ${i + 1}`} className={cn("overflow-hidden rounded-2xl border-2", activeImage === i ? "border-burgundy" : "border-transparent")}>
                <Image src={src} alt="" width={400} height={260} className="h-20 w-full object-cover sm:h-24" />
              </button>
            ))}
          </div>

          <Badge className="mt-8 bg-[#FBEED3] text-burgundy">{pkg.category} Catering <Sparkles className="h-3.5 w-3.5" /></Badge>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
            <h1 className="font-heading text-4xl font-semibold text-burgundy md:text-5xl">{pkg.name}</h1>
            <p className="flex items-center gap-2 text-sm">
              <span className="flex gap-0.5">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-saffron text-saffron" />)}</span>
              <strong>{pkg.rating.toFixed(1)}</strong><span className="text-muted-warm">({pkg.totalReviews} reviews)</span>
              <span className="text-muted-warm">· {pkg.totalBookings}+ events served</span>
            </p>
          </div>
          <p className="mt-4 max-w-3xl leading-7 text-muted-warm">{pkg.description} {pkg.additionalInfo}</p>
          <div className="mt-5 flex flex-wrap gap-x-7 gap-y-2 text-sm font-medium">
            <span className="inline-flex items-center gap-2"><ChefHat className="h-4 w-4 text-burgundy" /> Authentic Recipes</span>
            <span className="inline-flex items-center gap-2"><Users className="h-4 w-4 text-burgundy" /> {pkg.minGuests} - 1000+ Guests</span>
            <span className="inline-flex items-center gap-2"><Clock className="h-4 w-4 text-burgundy" /> 4-5 Hours Service</span>
            <span className="inline-flex items-center gap-2"><UtensilsCrossed className="h-4 w-4 text-burgundy" /> Premium Serving Setup</span>
          </div>

          <h2 className="mt-12 font-heading text-3xl font-semibold">Included <span className="italic text-burgundy">Menu</span></h2>
          <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Menu categories">
            {TABS.map((t) => (
              <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
                className={cn("rounded-full px-5 py-2.5 text-sm font-semibold transition", tab === t ? "bg-burgundy text-ivory" : "border border-border-warm bg-white hover:border-burgundy")}>{t}</button>
            ))}
          </div>
          <ul className="mt-6 space-y-5">
            {menuItems.length === 0 && <li className="text-sm text-muted-warm">No {tab.toLowerCase()} items listed for this package.</li>}
            {menuItems.map((item) => (
              <li key={item.name} className="flex items-baseline gap-3">
                <div className="min-w-0">
                  <h3 className="font-heading text-lg font-semibold">{item.name}</h3>
                  <p className="text-sm text-muted-warm">{item.description}</p>
                </div>
                <span className="menu-dots mx-1 flex-1" aria-hidden="true" />
                <span className="h-2 w-2 shrink-0 rounded-full bg-saffron" />
              </li>
            ))}
          </ul>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24">
          <div className="rounded-3xl border border-border-warm border-t-4 border-t-burgundy bg-white p-6 shadow-[0_18px_50px_rgba(69,19,28,0.10)]">
            <div className="flex items-start justify-between gap-3">
              <p className="font-heading text-[32px] font-semibold leading-none text-burgundy">{bdt(pkg.pricePerPerson)} <span className="font-sans text-sm font-medium text-muted-warm">/ person</span></p>
              <Badge className="bg-[#FBEED3] text-burgundy">Best Seller</Badge>
            </div>
            <p className="mt-3 flex items-center gap-2 text-sm text-muted-warm"><Users className="h-4 w-4" /> Minimum {pkg.minGuests} guests</p>
            <div className="mt-5 border-t border-border-warm pt-5">
              <Label htmlFor="guests">Number of Guests</Label>
              <div className="flex items-center justify-between rounded-2xl border border-border-warm px-2 py-2">
                <button aria-label="Decrease guests" onClick={() => setGuests((g) => Math.max(1, g - 10))} className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F7EAD7] hover:bg-[#FBEED3]"><Minus className="h-4 w-4" /></button>
                <input id="guests" type="number" min={1} value={guests} onChange={(e) => setGuests(Math.max(1, Number(e.target.value) || 1))} className="w-20 text-center text-lg font-bold outline-none" />
                <button aria-label="Increase guests" onClick={() => setGuests((g) => g + 10)} className="flex h-9 w-9 items-center justify-center rounded-full bg-burgundy text-ivory hover:bg-maroon-dark"><Plus className="h-4 w-4" /></button>
              </div>
              {guests < pkg.minGuests && <p className="mt-2 text-xs font-medium text-red-700">Minimum {pkg.minGuests} guests required for this package.</p>}
              <div className="mt-4 flex justify-between text-sm"><span>{bdt(pkg.pricePerPerson)} x {guests} guests</span><span className="font-semibold">{bdt(total)}</span></div>
              <div className="mt-3 flex items-baseline justify-between border-t border-dashed border-border-warm pt-3">
                <span className="font-heading text-xl">Total</span>
                <span className="font-heading text-[28px] font-semibold text-burgundy">{bdt(total)}</span>
              </div>
              <Button onClick={() => setBookingOpen(true)} className="mt-5 w-full py-3.5 text-[15px]">Book This Package</Button>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-sm text-muted-warm"><ShieldCheck className="h-4 w-4 text-burgundy" /> Pay after service completion</p>
              <div className="mt-5 grid grid-cols-4 gap-2 border-t border-border-warm pt-4 text-center text-[11px] font-medium text-muted-warm">
                <span><UtensilsCrossed className="mx-auto mb-1 h-5 w-5 text-burgundy" />Free Tasting</span>
                <span><Truck className="mx-auto mb-1 h-5 w-5 text-burgundy" />On-time Setup</span>
                <span><Users className="mx-auto mb-1 h-5 w-5 text-burgundy" />Professional Staff</span>
                <span><Sparkles className="mx-auto mb-1 h-5 w-5 text-burgundy" />Custom Menu</span>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-border-warm bg-white p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-burgundy font-heading text-2xl font-semibold text-ivory">{pkg.managerName.charAt(0)}</span>
              <div>
                <h3 className="font-heading text-xl font-semibold">{pkg.businessName}</h3>
                <p className="flex items-center gap-1 text-sm text-muted-warm"><MapPin className="h-3.5 w-3.5" /> {pkg.location}</p>
                <p className="mt-0.5 flex items-center gap-1 text-sm"><Star className="h-4 w-4 fill-saffron text-saffron" /><strong>{pkg.rating.toFixed(1)}</strong><span className="text-muted-warm">({pkg.totalReviews} reviews)</span></p>
              </div>
            </div>
            <Badge className="mt-4 border border-burgundy/30 bg-white text-burgundy"><BadgeCheck className="h-3.5 w-3.5" /> Verified Vendor · {pkg.managerName}</Badge>
            <Link href={`/packages?category=${pkg.category}`}><Button variant="outline" className="mt-4 w-full">View More Packages</Button></Link>
          </div>
        </aside>
      </div>

      <Modal open={bookingOpen} onClose={() => setBookingOpen(false)} title="Book this package">
        <p className="text-sm leading-6 text-muted-warm">{pkg.name} · {bdt(pkg.pricePerPerson)} per person · {guests} guests · <strong className="text-burgundy">Total {bdt(total)}</strong>. No payment now - you pay after the event is completed.</p>
        <form onSubmit={submitBooking} className="mt-5 space-y-4">
          <div><Label htmlFor="eventDate">Event Date</Label><Input id="eventDate" type="date" required value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} /></div>
          <div><Label htmlFor="location">Event Location</Label><Input id="location" required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Venue name and area, e.g. Dhanmondi Convention Hall" /></div>
          <div><Label htmlFor="modalGuests">Number of Guests</Label><Input id="modalGuests" type="number" min={pkg.minGuests} required value={guests} onChange={(e) => setGuests(Math.max(1, Number(e.target.value) || 1))} /></div>
          <div><Label htmlFor="instructions">Special Instructions</Label><Textarea id="instructions" rows={3} value={form.specialInstructions} onChange={(e) => setForm({ ...form, specialInstructions: e.target.value })} placeholder="Spice level, seating, vegetarian options..." /></div>
          <Button type="submit" disabled={submitting} className="w-full py-3">{submitting ? "Sending request..." : "Submit Booking Request"}</Button>
        </form>
      </Modal>
    </section>
  );
}
