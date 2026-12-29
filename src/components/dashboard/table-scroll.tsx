"use client";

import type { ReactNode } from "react";

// Modern horizontal scroll area for dashboard tables. The scrollbar only
// appears when the table is wider than its container (overflow-x: auto),
// stays thin and quiet, and turns burgundy/saffron on hover or keyboard
// focus. Touch swipe and keyboard scrolling keep working.
export function TableScroll({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div className="dashboard-table-scroll" tabIndex={0} role="region" aria-label={label ?? "Scrollable table"}>
      {children}
    </div>
  );
}
