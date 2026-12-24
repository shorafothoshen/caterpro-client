"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircleHeart, Minus, SendHorizonal, Sparkles, X } from "lucide-react";
import { fetchPackages, normalizePackage } from "@/lib/api";
import { apiUrl, bdt, cn } from "@/lib/utils";
import type { CateringPackage } from "@/types";

import { localAssistantAnswer, type AssistantMessage } from "@/lib/ai-local-answer";

const CHIPS = ["Wedding packages", "Under BDT 500/person", "Birthday for 80 guests, budget 40000", "How does payment work?"];

export function AiAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<AssistantMessage[]>([
    { role: "assistant", text: "Assalamu alaikum! Tell me about your event and I will suggest the best catering package for you." },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, [messages, typing, open]);

  async function send(raw?: string) {
    const text = (raw ?? input).trim();
    if (!text || typing) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text }]);
    setTyping(true);
    let answer: AssistantMessage | null = null;
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 6000);
      const res = await fetch(`${apiUrl()}/ai/chat`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }), signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        const json = await res.json();
        const data = json?.data ?? json;
        if (data?.reply) {
          const pkgs = Array.isArray(data.packages)
            ? (data.packages
                .map((p: Record<string, unknown>) => normalizePackage(p))
                .filter(Boolean) as CateringPackage[])
            : undefined;
          answer = { role: "assistant", text: String(data.reply), packages: pkgs?.length ? pkgs : undefined, guests: data.guests };
        }
      }
    } catch { /* Gemini endpoint not running yet - local fallback below */ }
    if (!answer) {
      // Local fallback recommends from the same package list the site
      // shows: real API packages, or demo packages only in demo mode.
      const pool = await fetchPackages().catch(() => [] as CateringPackage[]);
      answer = localAssistantAnswer(text, pool);
    }
    setTyping(false);
    setMessages((m) => [...m, answer as AssistantMessage]);
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.section
            initial={{ opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 24, scale: 0.98 }}
            className="fixed bottom-24 right-4 z-[80] flex h-[min(640px,calc(100dvh-8rem))] w-[calc(100%-2rem)] max-w-[400px] flex-col overflow-hidden rounded-3xl border border-border-warm bg-ivory shadow-2xl sm:right-6"
            aria-label="CaterPro Assistant chat"
          >
            <header className="flex items-center gap-3 bg-burgundy px-5 py-4 text-ivory">
              <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-ivory text-burgundy">
                <svg viewBox="0 0 48 32" className="h-6 w-8" fill="none" aria-hidden="true"><path d="M6 26a18 15 0 0 1 36 0" stroke="#6B1F2A" strokeWidth="3" strokeLinecap="round" /><circle cx="24" cy="8" r="2.6" fill="#E9A13B" /><path d="M3 29h42" stroke="#E9A13B" strokeWidth="3" strokeLinecap="round" /></svg>
                <Sparkles className="absolute -right-1 -top-1 h-4 w-4 text-saffron" />
              </span>
              <div className="flex-1">
                <h2 className="font-heading text-xl font-semibold leading-none">CaterPro Assistant</h2>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-ivory/80"><span className="h-2 w-2 rounded-full bg-green-400" /> Online - replies instantly</p>
              </div>
              <button aria-label="Minimize chat" onClick={() => setOpen(false)} className="rounded-full p-1.5 hover:bg-white/10"><Minus className="h-5 w-5" /></button>
              <button aria-label="Close chat" onClick={() => setOpen(false)} className="rounded-full p-1.5 hover:bg-white/10"><X className="h-5 w-5" /></button>
            </header>

            <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
              {messages.map((m, i) => (
                <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                  <div className={cn("max-w-[88%]", m.role === "user" ? "" : "w-full")}>
                    <div className={cn("rounded-3xl px-4 py-3 text-sm leading-6 shadow-sm", m.role === "user" ? "rounded-br-md bg-burgundy text-ivory" : "rounded-bl-md bg-white text-charcoal")}>{m.text}</div>
                    {m.packages?.map((p) => (
                      <div key={p.id} className="mt-3 flex gap-3 rounded-3xl border border-border-warm bg-white p-3 shadow-sm">
                        <Image src={p.image} alt={p.name} width={160} height={140} className="arch-sm h-24 w-24 shrink-0 object-cover" />
                        <div className="min-w-0">
                          <h3 className="font-heading text-[17px] font-semibold leading-snug">{p.name}</h3>
                          <p className="mt-1 text-sm font-semibold text-burgundy">{bdt(p.pricePerPerson)} / person</p>
                          <p className="text-xs text-muted-warm">Total {bdt(p.pricePerPerson * (m.guests ?? 80))} for {m.guests ?? 80} guests</p>
                          <Link href={`/packages/${p.id}`} onClick={() => setOpen(false)} className="mt-2 inline-block rounded-full border border-burgundy/40 px-3.5 py-1.5 text-xs font-semibold text-burgundy hover:bg-burgundy hover:text-ivory">View Package</Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {typing && <div className="flex gap-1.5 rounded-3xl rounded-bl-md bg-white px-4 py-3.5 shadow-sm w-fit" aria-label="Assistant is typing">{[0, 1, 2].map((d) => <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-saffron" style={{ animationDelay: `${d * 0.15}s` }} />)}</div>}
            </div>

            <div className="border-t border-border-warm bg-ivory px-4 pb-4 pt-3">
              <div className="mb-3 flex flex-wrap gap-2">
                {CHIPS.map((chip) => <button key={chip} onClick={() => send(chip)} className="rounded-full border border-border-warm bg-white px-3 py-1.5 text-xs font-medium hover:border-burgundy hover:text-burgundy">{chip}</button>)}
              </div>
              <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex items-center gap-2 rounded-full border border-border-warm bg-white p-1.5 focus-within:border-burgundy">
                <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about packages, menus or booking..." className="min-w-0 flex-1 bg-transparent px-3 text-sm outline-none placeholder:text-muted-warm" />
                <button aria-label="Send message" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-burgundy text-ivory hover:bg-maroon-dark"><SendHorizonal className="h-4.5 w-4.5" /></button>
              </form>
              <p className="mt-2.5 text-center text-[11px] text-muted-warm">Suggestions are based on real available packages.</p>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
      <button onClick={() => setOpen((v) => !v)} aria-label={open ? "Close CaterPro Assistant" : "Open CaterPro Assistant"}
        className="fixed bottom-6 right-4 z-[80] flex h-16 w-16 items-center justify-center rounded-full bg-burgundy text-ivory shadow-2xl transition hover:bg-maroon-dark sm:right-6">
        {open ? <X className="h-7 w-7" /> : <MessageCircleHeart className="h-8 w-8" />}
        {!open && <span className="absolute -right-0.5 -top-0.5 h-4 w-4 rounded-full border-2 border-ivory bg-saffron" />}
      </button>
      {!open && <span className="fixed bottom-[92px] right-5 z-[79] hidden rounded-xl bg-white px-3 py-1.5 text-xs font-semibold shadow-lg sm:block">Ask AI Assistant</span>}
    </>
  );
}
