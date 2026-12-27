"use client";
import Image from "next/image";
import { useState, type FormEvent } from "react";
import { ChevronDown, Clock, Mail, MapPin, Phone, SendHorizonal, ShieldCheck } from "lucide-react";
import { FacebookIcon, InstagramIcon, LinkedinIcon } from "@/components/ui/social-icons";
import { IMAGES } from "@/lib/demo-data";
import { cn } from "@/lib/utils";
import { sendContactMessage } from "@/lib/actions/contact";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { SectionHeading } from "@/components/ui/section-heading";
import { useToast } from "@/components/ui/use-toast";

const FAQS = [
  { q: "When do I pay for my booking?", a: "You pay only after your event is served. No advance payment stress - enjoy first, pay later." },
  { q: "How do I become a catering partner?", a: "Register as a customer, then contact us or ask the admin to authorize your business account. Verified partners get a manager dashboard to publish packages." },
  { q: "Can I cancel a pending request?", a: "Yes, you can cancel any pending request anytime from your dashboard before the manager confirms it." },
];

export default function ContactPage() {
  const { toast } = useToast();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [sending, setSending] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    const result = await sendContactMessage({
      name: String(data.name ?? ""),
      email: String(data.email ?? ""),
      subject: String(data.subject ?? "Other"),
      message: String(data.message ?? ""),
    });
    setSending(false);
    if (!result.ok) {
      // Keep the typed message so the visitor can retry - never fake success.
      toast({ title: "Message could not be sent", description: `${result.error} Please try again, or email hello@caterpro.com.bd.`, variant: "error" });
      return;
    }
    form.reset();
    toast({
      title: result.demo ? "Demo mode preview" : "Message sent",
      description: result.demo
        ? "Nothing was sent to a server. Run the backend to save contact messages."
        : "Our team will get back to you shortly. We usually reply within 2 hours, Mon - Sat.",
      variant: "success",
    });
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <h1 className="font-heading text-5xl font-semibold text-charcoal md:text-6xl">Contact <span className="italic text-burgundy">Us</span></h1>
      <p className="mt-3 max-w-xl text-[16px] leading-7 text-muted-warm">Questions about a booking, a package, or joining as a partner? We are here to help.</p>

      <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1fr_1.25fr]">
        <div className="space-y-5">
          <div className="relative">
            <Image src={IMAGES.banquet} alt="Catering team setting a banquet table" width={1000} height={1100} className="arch h-[420px] w-full object-cover" />
            <div className="absolute bottom-6 right-5 rounded-3xl bg-white px-5 py-4 text-center shadow-xl">
              <p className="text-sm font-semibold">We usually reply<br />within 2 hours</p><p className="text-xs text-muted-warm">Mon - Sat</p>
            </div>
          </div>
          {[
            { icon: MapPin, title: "Visit Us", lines: ["House 12, Road 5, Dhanmondi,", "Dhaka 1205, Bangladesh"] },
            { icon: Phone, title: "Call Us", lines: ["+880 1700-000000", "Sat - Thu, 9 AM - 9 PM for support"] },
            { icon: Mail, title: "Email Us", lines: ["hello@caterpro.com.bd", "We reply within one business day"] },
          ].map((card) => (
            <div key={card.title} className="flex gap-4 rounded-3xl border border-border-warm bg-white p-5 shadow-sm">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#FBEED3] text-burgundy"><card.icon className="h-6 w-6" /></span>
              <div><h2 className="font-heading text-xl font-semibold">{card.title}</h2>{card.lines.map((l) => <p key={l} className="text-sm text-muted-warm">{l}</p>)}</div>
            </div>
          ))}
          <div className="flex items-center justify-between gap-4 rounded-3xl border border-border-warm bg-white p-5 shadow-sm">
            <div className="flex gap-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#FBEED3] text-burgundy"><Clock className="h-6 w-6" /></span>
              <div><h2 className="font-heading text-xl font-semibold">Opening Hours</h2><p className="font-semibold">Sat - Thu, 9 AM - 9 PM</p><p className="text-sm text-muted-warm">Friday: Closed for Jummah prayer</p></div>
            </div>
            <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-[#FBEED3] px-3 py-1.5 text-xs font-bold text-burgundy sm:inline-flex"><span className="h-2 w-2 rounded-full bg-saffron" /> Open Now</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="rounded-[32px] border border-border-warm bg-white p-7 shadow-sm sm:p-9">
          <h2 className="text-center font-heading text-3xl font-semibold">Send us a <span className="italic text-burgundy">message</span></h2>
          <p className="mt-2 text-center text-sm text-muted-warm">Fill out the form and our team will get back to you shortly.</p>
          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            <div><Label htmlFor="name">Full Name</Label><Input id="name" name="name" required placeholder="Your full name" /></div>
            <div><Label htmlFor="email">Email Address</Label><Input id="email" name="email" type="email" required placeholder="you@example.com" /></div>
          </div>
          <div className="mt-4"><Label htmlFor="subject">Subject</Label>
            <Select id="subject" name="subject" defaultValue="Booking Support">
              <option>Booking Support</option><option>Package Question</option><option>Become a Partner</option><option>Payment Help</option><option>Other</option>
            </Select></div>
          <div className="mt-4"><Label htmlFor="message">Message</Label>
            <Textarea id="message" name="message" required rows={6} placeholder="Tell us how we can help you... (event date, guests, location, etc.)" /></div>
          <Button type="submit" disabled={sending} className="mt-6 w-full py-3.5">{sending ? "Sending..." : "Send Message"} <SendHorizonal className="h-4 w-4" /></Button>
          <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted-warm"><ShieldCheck className="h-4 w-4 text-burgundy" /> Your information is safe with us. We never share your details.</p>
        </form>
      </div>

      <div className="mt-16">
        <SectionHeading title={<>Quick <span className="italic text-burgundy">Answers</span></>} />
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {FAQS.map((faq, i) => (
            <div key={faq.q} className="rounded-3xl border border-border-warm bg-white p-6 shadow-sm">
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="flex w-full items-start justify-between gap-3 text-left" aria-expanded={openFaq === i}>
                <span className="font-heading text-xl font-semibold leading-snug">{faq.q}</span>
                <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border-warm text-burgundy transition", openFaq === i && "rotate-180")}><ChevronDown className="h-4 w-4" /></span>
              </button>
              {openFaq === i && <p className="mt-3 text-sm leading-6 text-muted-warm">{faq.a}</p>}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-10 flex flex-col items-center justify-between gap-5 rounded-[32px] border border-border-warm bg-[#FDF1DE] px-7 py-7 sm:flex-row">
        <div><h2 className="font-heading text-2xl font-semibold">Follow CaterPro</h2><p className="text-sm text-muted-warm">Get ideas, offers and real event inspiration.</p></div>
        <div className="flex items-center gap-3">
          {[FacebookIcon, InstagramIcon, LinkedinIcon].map((Icon, i) => <span key={i} role="img" aria-label="Social link" className="flex h-11 w-11 items-center justify-center rounded-full border border-burgundy/30 bg-white text-burgundy"><Icon className="h-5 w-5" /></span>)}
          <span role="img" aria-label="X" className="flex h-11 w-11 items-center justify-center rounded-full border border-burgundy/30 bg-white text-burgundy">
            <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="currentColor" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23.3 22h-6.3l-4.9-6.4L6.4 22H3.3l7.3-8.3L2.7 2h6.4l4.4 5.9L18.9 2Zm-1.1 18h1.7L7.1 3.9H5.3L17.8 20Z" /></svg>
          </span>
        </div>
        <p className="flex items-center gap-2 text-sm"><Phone className="h-4 w-4 text-burgundy" /> For urgent queries:<br className="sm:hidden" /> <strong>+880 1700-000000</strong></p>
      </div>
    </section>
  );
}
