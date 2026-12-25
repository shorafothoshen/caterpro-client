"use client";
import { Suspense } from "react";
import { PackagesContent } from "@/components/packages/packages-content";
import { PackageSkeletonGrid } from "@/components/packages/package-skeleton-grid";

export default function PackagesPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16"><PackageSkeletonGrid /></div>}>
      <PackagesContent />
    </Suspense>
  );
}
