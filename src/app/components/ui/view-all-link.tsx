"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
export const ViewAllLink = ({ href }: { href: string }) => (
  <Link href={href} className="inline-flex items-center gap-1 text-sm font-semibold text-burgundy hover:underline">View All <ArrowRight className="h-4 w-4" /></Link>
);
