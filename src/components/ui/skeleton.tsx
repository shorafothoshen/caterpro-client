"use client";

import { cn } from "@/lib/utils";

/* shadcn/ui Skeleton, themed with the warm CaterPro placeholder color. */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse rounded-md bg-[#F1E2CC]", className)}
      {...props}
    />
  );
}

export { Skeleton };
