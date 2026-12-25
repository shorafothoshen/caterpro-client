import { bdt } from "@/lib/utils";
import type { CateringPackage } from "@/types";

export type AssistantMessage = { role: "assistant" | "user"; text: string; packages?: CateringPackage[]; guests?: number };
export function localAssistantAnswer(input: string, pool: CateringPackage[]): AssistantMessage {
  const text = input.toLowerCase();
  if (/(pay|payment|advance|stripe)/.test(text)) {
    return { role: "assistant", text: "You pay the full amount only after the catering service is completed - no advance, no partial payment. Once the manager marks your event Completed, the Pay Now button appears in your dashboard and payment is verified securely on our server." };
  }
  if (/(book|booking|confirm|cancel)/.test(text) && !/(package|menu|guest|budget)/.test(text)) {
    return { role: "assistant", text: "Booking is simple: choose a package, send a request with your event date, location and guest count, and the catering manager confirms it. You can cancel free of charge while the request is still Pending." };
  }
  const guestsMatch = text.match(/(\d{2,4})\s*(guest|people|person|jon)/) ?? text.match(/for\s+(\d{2,4})/);
  const budgetMatch = text.replace(/,/g, "").match(/(\d{4,7})\s*(bdt|taka|tk)?/) ;
  const perPersonMatch = text.match(/under\s*(?:bdt\s*)?(\d{3,4})/);
  const guests = guestsMatch ? parseInt(guestsMatch[1], 10) : 80;
  const budget = budgetMatch && parseInt(budgetMatch[1], 10) >= 5000 ? parseInt(budgetMatch[1], 10) : undefined;
  const category = ["wedding", "corporate", "birthday", "outdoor", "family"].find((c) => text.includes(c));
  pool = pool.filter((p) => p.isAvailable && p.isVisible);
  if (category) pool = pool.filter((p) => p.category.toLowerCase() === category);
  if (perPersonMatch) pool = pool.filter((p) => p.pricePerPerson <= parseInt(perPersonMatch[1], 10));
  if (budget) pool = pool.filter((p) => p.pricePerPerson * guests <= budget && guests >= p.minGuests);
  pool = [...pool].sort((a, b) => b.rating - a.rating).slice(0, 2);
  if (!pool.length) {
    return { role: "assistant", text: `I could not find a package matching that exactly for ${guests} guests${budget ? ` within ${bdt(budget)}` : ""}. Try a slightly higher budget or fewer guests, and I will suggest the closest options from our available packages.` };
  }
  return {
    role: "assistant", guests, packages: pool,
    text: budget
      ? `For ${guests} guests within ${bdt(budget)}, these packages fit your budget:`
      : `Here are suitable ${category ? category + " " : ""}packages for ${guests} guests:`,
  };
}

