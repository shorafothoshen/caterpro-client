import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }


/** Home dashboard for a session role. Unknown roles land on customer. */
export const dashboardPathForRole = (role: unknown): string =>
  role === "admin"
    ? "/dashboard/admin"
    : role === "manager"
      ? "/dashboard/manager"
      : "/dashboard/customer";
