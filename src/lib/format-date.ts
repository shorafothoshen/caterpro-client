/* Format an ISO date for dashboard tables. */
export const fmtDate = (iso: string) => {
  if (!iso) return "-";
  const date = new Date(iso.length > 10 ? iso : `${iso}T00:00:00`);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};
