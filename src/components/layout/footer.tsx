"use client";
import Link from "next/link";
import { useState } from "react";
import { sendContactMessage } from "@/lib/actions/contact";
import { ClocheLogo } from "@/components/layout/cloche-logo";
import { FacebookIcon, InstagramIcon, LinkedinIcon } from "@/components/ui/social-icons";
export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [subscribeNote, setSubscribeNote] = useState("");
  const [subscribing, setSubscribing] = useState(false);
  async function subscribe() {
    if (!email.includes("@") || subscribing) return;
    setSubscribing(true);
    const result = await sendContactMessage({
      name: "Newsletter subscriber",
      email,
      subject: "Newsletter",
      message: "Please subscribe this email to CaterPro updates.",
    });
    setSubscribing(false);
    if (result.ok && !result.demo) { setSubscribed(true); setSubscribeNote(""); }
    else if (result.ok && result.demo) setSubscribeNote("Demo mode preview - nothing was sent. Run the server to save subscriptions.");
    else setSubscribeNote(result.ok ? "" : result.error);
  }
  return (
    <footer className="bg-maroon-dark text-ivory">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr] lg:px-8">
        <div>
          <ClocheLogo light />
          <p className="mt-4 max-w-xs text-sm leading-6 text-ivory/75">Premium catering, made simple across Bangladesh. Verified partners, transparent pricing, pay after service.</p>
          <div className="mt-5 flex gap-3">
            {[{ icon: FacebookIcon, label: "Facebook" }, { icon: InstagramIcon, label: "Instagram" }, { icon: LinkedinIcon, label: "LinkedIn" }].map(({ icon: Icon, label }) => (
              <span key={label} role="img" aria-label={label} className="flex h-9 w-9 items-center justify-center rounded-full border border-ivory/25"><Icon className="h-4 w-4" /></span>
            ))}
            <span role="img" aria-label="X" className="flex h-9 w-9 items-center justify-center rounded-full border border-ivory/25">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23.3 22h-6.3l-4.9-6.4L6.4 22H3.3l7.3-8.3L2.7 2h6.4l4.4 5.9L18.9 2Zm-1.1 18h1.7L7.1 3.9H5.3L17.8 20Z" /></svg>
            </span>
          </div>
        </div>
        <div>
          <h3 className="font-heading text-lg font-semibold">Quick Links</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
            <li><Link className="hover:text-saffron" href="/">Home</Link></li>
            <li><Link className="hover:text-saffron" href="/packages">Catering Services</Link></li>
            <li><Link className="hover:text-saffron" href="/about">About Us</Link></li>
            <li><Link className="hover:text-saffron" href="/register">Become a Partner</Link></li>
            <li><Link className="hover:text-saffron" href="/contact">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-heading text-lg font-semibold">Catering Services</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
            {["Wedding", "Corporate", "Birthday", "Outdoor", "Family"].map((c) => (
              <li key={c}><Link className="hover:text-saffron" href={`/packages?category=${c}`}>{c} Catering</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-heading text-lg font-semibold">Stay Updated</h3>
          <p className="mt-4 text-sm leading-6 text-ivory/75">Get catering ideas, offers and menus in your inbox.</p>
          {subscribed ? <p className="mt-4 rounded-xl bg-ivory/10 px-4 py-3 text-sm text-saffron">Thank you for subscribing.</p> : (
            <form className="mt-4 flex overflow-hidden rounded-full bg-white p-1" onSubmit={(e) => { e.preventDefault(); void subscribe(); }}>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required placeholder="Enter your email address" className="min-w-0 flex-1 px-4 text-sm text-charcoal outline-none" />
              <button disabled={subscribing} className="shrink-0 rounded-full bg-saffron px-4 py-2 text-sm font-semibold text-maroon-dark hover:bg-[#d98f27] disabled:opacity-60">{subscribing ? "Sending..." : "Subscribe"}</button>
            </form>
          )}
          {subscribeNote ? <p className="mt-2 text-xs text-saffron">{subscribeNote}</p> : null}
          <p className="mt-3 text-xs text-ivory/55">House 12, Road 5, Dhanmondi, Dhaka · +880 1700-000000 · hello@caterpro.com.bd</p>
        </div>
      </div>
      <div className="border-t border-ivory/15">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-ivory/60 sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} CaterPro. All rights reserved. Made with care in Bangladesh.</p>
          <p>Privacy Policy · Terms of Service · Help Center</p>
        </div>
      </div>
    </footer>
  );
}

/* Rule: no small uppercase eyebrow label above headings, anywhere. */
