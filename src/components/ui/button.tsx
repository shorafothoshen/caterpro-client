"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/* shadcn/ui Button, themed for CaterPro (burgundy / saffron, pill shape).
   Extra variant names primary, saffron and danger are kept as aliases so
   existing call sites keep working unchanged. */
const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-maroon-dark",
        primary: "bg-primary text-primary-foreground hover:bg-maroon-dark",
        secondary: "bg-accent text-accent-foreground hover:bg-[#d98f27]",
        saffron: "bg-accent text-accent-foreground hover:bg-[#d98f27]",
        destructive: "bg-destructive text-white hover:bg-red-800 focus-visible:ring-destructive/30",
        danger: "bg-destructive text-white hover:bg-red-800 focus-visible:ring-destructive/30",
        outline: "border border-primary/40 bg-white text-primary hover:bg-primary hover:text-primary-foreground",
        ghost: "text-charcoal hover:bg-[#F7EAD7]",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "px-5 py-2.5",
        sm: "px-4 py-2 text-xs",
        lg: "px-7 py-3 text-base",
        icon: "size-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
