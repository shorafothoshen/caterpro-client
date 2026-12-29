"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

// Long cell data: shown with an ellipsis so the table stays neat, and the
// full text appears in a small bar above it on mouse hover or keyboard
// focus. Short data renders in full with no tooltip and no tab stop.
export function TruncatedText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [truncated, setTruncated] = useState(false);
  const [tip, setTip] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setTruncated(el.scrollWidth > el.clientWidth + 1);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, [text]);

  function show() {
    const el = ref.current;
    if (!el || el.scrollWidth <= el.clientWidth + 1) return;
    const rect = el.getBoundingClientRect();
    setTip({
      x: Math.min(Math.max(rect.left + rect.width / 2, 90), window.innerWidth - 90),
      y: rect.top,
    });
  }

  return (
    <>
      <span
        ref={ref}
        tabIndex={truncated ? 0 : undefined}
        aria-label={truncated ? text : undefined}
        onMouseEnter={show}
        onMouseLeave={() => setTip(null)}
        onFocus={show}
        onBlur={() => setTip(null)}
        className={cn(
          "block max-w-[220px] truncate",
          truncated && "cursor-help rounded outline-none focus-visible:ring-2 focus-visible:ring-saffron",
          className,
        )}
      >
        {text}
      </span>
      {tip &&
        createPortal(
          <span
            role="tooltip"
            style={{ left: tip.x, top: tip.y }}
            className="pointer-events-none fixed z-50 max-w-xs -translate-x-1/2 -translate-y-[calc(100%+8px)] whitespace-normal break-words rounded-xl bg-maroon-dark px-3 py-2 text-center text-xs font-medium leading-5 text-ivory shadow-xl"
          >
            {text}
          </span>,
          document.body,
        )}
    </>
  );
}
