"use client";
export function DataNotice({ message }: { message: string }) {
  return (
    <p className="rounded-3xl border border-border-warm bg-[#FBEED3] px-5 py-4 text-sm font-medium text-burgundy" role="status">
      {message}
    </p>
  );
}
