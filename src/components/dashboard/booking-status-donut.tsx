"use client";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { StatusSlice } from "@/lib/types/home";

/**
 * Charts render only the data the page passes in. Pages pass demo series
 * in demo mode and series computed from real API rows otherwise, so an
 * empty real dataset shows an honest empty state, never demo numbers.
 */
export function BookingStatusDonut({ data = [] }: { data?: StatusSlice[] }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (total === 0) {
    return (
      <div className="flex h-52 w-full items-center justify-center rounded-2xl border border-dashed border-border-warm px-6 text-center text-sm text-muted-warm">
        No bookings yet. The status breakdown will appear here after the first booking request.
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div className="relative h-52 w-52 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={62} outerRadius={92} paddingAngle={2} stroke="#FFF8EE" strokeWidth={2}>
              {data.map((d) => <Cell key={d.name} fill={d.color} />)}
            </Pie>
            <Tooltip contentStyle={{ borderRadius: 14, border: "1px solid #ECDCC8", fontSize: 13 }} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-heading text-3xl font-semibold">{total.toLocaleString()}</span>
          <span className="text-xs text-muted-warm">Total Bookings</span>
        </div>
      </div>
      <ul className="w-full space-y-2.5">
        {data.map((d) => (
          <li key={d.name} className="flex items-center gap-2.5 text-sm">
            <span className="h-3 w-3 rounded-full" style={{ background: d.color }} />
            <span className="flex-1 font-medium">{d.name}</span>
            <span className="font-semibold">{d.value}</span>
            <span className="w-10 text-right text-muted-warm">{Math.round((d.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
