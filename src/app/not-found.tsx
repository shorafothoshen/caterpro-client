import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Gift, Headset, ListChecks } from "lucide-react";
import { AiAssistant } from "@/components/ai/ai-assistant";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { IMAGES } from "@/lib/demo-data";

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
        <div>
          <p className="font-heading text-[110px] font-semibold leading-none text-burgundy sm:text-[150px]">404</p>
          <div className="mt-2 h-1 w-44 rounded bg-saffron" />
          <h1 className="mt-6 font-heading text-4xl font-semibold text-charcoal md:text-5xl">This page is not on the <span className="italic text-burgundy">menu</span></h1>
          <p className="mt-4 max-w-lg leading-7 text-muted-warm">The page you are looking for may have been moved, or it is still in the kitchen. Let us take you back to something delicious.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/"><Button className="px-6 py-3">Back to Home <ArrowRight className="h-4 w-4" /></Button></Link>
            <Link href="/packages"><Button variant="outline" className="px-6 py-3">Explore Catering Services <ArrowRight className="h-4 w-4" /></Button></Link>
          </div>
          <p className="mt-10 text-sm font-medium text-muted-warm">Looking for something else?</p>
          <div className="mt-3 flex flex-wrap gap-x-8 gap-y-3 text-sm font-semibold text-charcoal">
            <Link href="/packages" className="inline-flex items-center gap-2 hover:text-burgundy"><Gift className="h-4 w-4 text-burgundy" /> Popular Packages</Link>
            <Link href="/#how-it-works" className="inline-flex items-center gap-2 hover:text-burgundy"><ListChecks className="h-4 w-4 text-burgundy" /> How It Works</Link>
            <Link href="/contact" className="inline-flex items-center gap-2 hover:text-burgundy"><Headset className="h-4 w-4 text-burgundy" /> Contact Support</Link>
          </div>
        </div>
        <div className="relative">
          <Image src={IMAGES.emptyPlate} alt="An empty plate under a serving cloche" width={1000} height={1100} className="arch h-[520px] w-full object-cover" />
          <div className="absolute -left-2 bottom-10 rounded-3xl bg-saffron px-5 py-4 text-center font-heading text-lg font-semibold text-maroon-dark shadow-xl sm:left-6">No dish<br />found</div>
        </div>
      </main>
      <Footer />
      <AiAssistant />
    </>
  );
}
