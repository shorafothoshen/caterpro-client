import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }
export const bdt = (n: number) => `BDT ${n.toLocaleString("en-IN")}`;
// Demo data is opt-in only: anything other than the exact string "true"
// (including unset) means real data or an honest empty/error state.
export const demoMode = () => process.env.NEXT_PUBLIC_DEMO_MODE === "true";
export const apiUrl = () => (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/$/, "");

/** Home dashboard for a session role. Unknown roles land on customer. */
export const dashboardPathForRole = (role: unknown): string =>
  role === "admin"
    ? "/dashboard/admin"
    : role === "manager"
      ? "/dashboard/manager"
      : "/dashboard/customer";
