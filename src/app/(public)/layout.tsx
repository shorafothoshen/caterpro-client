import dns from 'node:dns';
dns.setServers(['8.8.8.8', '8.8.4.4']);
import type { ReactNode } from "react";
import { AiAssistant } from "@/components/ai/ai-assistant";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
      <Footer />
      <AiAssistant />
    </>
  );
}
