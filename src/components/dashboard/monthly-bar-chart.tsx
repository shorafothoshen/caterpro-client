"use client";
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { bdt } from "@/lib/formatters";
import type { MonthlyPoint } from "@/lib/types/home";

/**
 * Charts render only the data the page passes in. Pages pass demo series
 * in demo mode and series computed from real API rows otherwise, so an
 * empty real dataset shows an honest empty state, never demo numbers.
 */
export function MonthlyBarChart({
  metric = "bookings",
  data = [],
}: {
  metric?: "bookings" | "revenue";
  data?: MonthlyPoint[];
}) {
  const hasData = data.some((entry) => entry[metric] > 0);
  if (!hasData) {
    return (
      <div className="flex h-56 w-full items-center justify-center rounded-2xl border border-dashed border-border-warm px-6 text-center text-sm text-muted-warm">
        {metric === "revenue"
          ? "No paid revenue in the last 6 months yet. Verified payments will appear here."
          : "No bookings in the last 6 months yet. New bookings will appear here."}
      </div>
    );
  }
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, left: metric === "revenue" ? 8 : -18, bottom: 0 }}>
          <XAxis dataKey="month" tickLine={false} axisLine={{ stroke: "#ECDCC8" }} tick={{ fontSize: 12, fill: "#7A6A63" }} />
          <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#7A6A63" }}
            tickFormatter={(v: number) => metric === "revenue" ? `${Math.round(v / 100000)}L` : String(v)} />
          <Tooltip formatter={(value) => metric === "revenue" ? [bdt(Number(value)), "Revenue"] : [value, "Bookings"]}
            contentStyle={{ borderRadius: 14, border: "1px solid #ECDCC8", fontSize: 13 }} cursor={{ fill: "#FDF1DE" }} />
          <Bar dataKey={metric} radius={[7, 7, 0, 0]}>
            {data.map((entry, i) => <Cell key={`${entry.month}-${i}`} fill={i === data.length - 2 ? "#E9A13B" : "#6B1F2A"} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
