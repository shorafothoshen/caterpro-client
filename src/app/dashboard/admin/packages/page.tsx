"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Eye, EyeOff, Search, Trash2 } from "lucide-react";
import { deletePackage, updatePackageVisibility } from "@/lib/actions/packages";
import { loadAdminPackages } from "@/lib/api/packages";
import { DataNotice } from "@/components/ui/data-notice";
import { cn } from "@/lib/utils";
import { bdt } from "@/lib/formatters";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import type { CateringPackage } from "@/lib/types/packages";
import { TableScroll } from "@/components/dashboard/table-scroll";
import { TruncatedText } from "@/components/dashboard/truncated-text";

export default function AdminPackagesPage() {
  const { toast } = useToast();
  const [packages, setPackages] = useState<CateringPackage[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    loadAdminPackages()
      .then((result) => {
        if (!active) return;
        if (result.ok) setPackages(result.data);
        else {
          setPackages([]);
          setError(result.error);
        }
      })
      .catch(() => {
        if (active) {
          setPackages([]);
          setError("Could not load packages. The server may be unreachable - please try again.");
        }
      });
    return () => {
      active = false;
    };
  }, []);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [deleting, setDeleting] = useState<CateringPackage | null>(null);
  const filtered = useMemo(
    () =>
      (packages ?? []).filter(
        (p) =>
          (category === "All" || p.category === category) &&
          (p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.businessName.toLowerCase().includes(search.toLowerCase())),
      ),
    [packages, search, category],
  );

  async function toggleVisible(pkg: CateringPackage) {
    const nextVisible = pkg.isVisible === false;
    const result = await updatePackageVisibility(pkg.id, {
      isVisible: nextVisible,
    });
    if (!result.ok) {
      toast({
        title: "Could not update visibility",
        description: result.error,
        variant: "error",
      });
      return;
    }
    setPackages((list) =>
      (list ?? []).map((x) =>
        x.id === pkg.id ? { ...x, isVisible: nextVisible } : x,
      ),
    );
    toast({
      title: nextVisible ? "Package visible" : "Package hidden",
      description: `${pkg.name} ${nextVisible ? "is now shown to customers" : "is hidden from customers"}.`,
      variant: "success",
    });
  }

  async function confirmDelete() {
    if (!deleting) return;
    const target = deleting;
    const result = await deletePackage(target.id);
    setDeleting(null);
    if (!result.ok) {
      toast({
        title: "Could not delete package",
        description: result.error,
        variant: "error",
      });
      return;
    }
    setPackages((l) => (l ?? []).filter((pkg) => pkg.id !== target.id));
    toast({
      title: "Package deleted",
      description: "The package has been removed.",
      variant: "success",
    });
  }

  return (
    <div>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {["All", ...Array.from(new Set((packages ?? []).map((p) => p.category)))].map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold transition",
                category === c
                  ? "bg-burgundy text-ivory"
                  : "border border-border-warm bg-white hover:border-burgundy",
              )}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="relative lg:w-72">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-warm" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search package or business..."
            className="rounded-full pl-10"
            aria-label="Search packages"
          />
        </div>
      </div>
      {error && (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <div className="flex-1"><DataNotice message={error} /></div>
          <button onClick={() => window.location.reload()} className="rounded-full border border-border-warm bg-white px-4 py-2 text-sm font-semibold text-burgundy hover:border-burgundy">Retry</button>
        </div>
      )}
      <Card className="mt-5 overflow-hidden">
        <h2 className="px-5 pb-2 pt-5 font-heading text-2xl font-semibold">
          All Catering Packages{" "}
          <span className="text-base font-normal text-muted-warm">
            ({filtered.length})
          </span>
        </h2>
        <TableScroll label="All catering packages table">
          <table className="w-full min-w-[920px] text-left text-sm">
            <thead>
              <tr className="border-b border-border-warm bg-ivory/70 text-xs font-bold tracking-wide text-muted-warm">
                <th className="px-5 py-3.5">PACKAGE</th>
                <th className="px-3 py-3.5">BUSINESS</th>
                <th className="px-3 py-3.5">CATEGORY</th>
                <th className="px-3 py-3.5">PRICE / PERSON</th>
                <th className="px-3 py-3.5">BOOKINGS</th>
                <th className="px-3 py-3.5">VISIBILITY</th>
                <th className="px-5 py-3.5 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr
                  key={p.id}
                  className="border-b border-border-warm/70 last:border-0 hover:bg-ivory/60"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <Image
                        src={p.image}
                        alt=""
                        width={120}
                        height={90}
                        className="h-14 w-[72px] shrink-0 rounded-2xl object-cover"
                      />
                      <div>
                        <Link
                          href={`/packages/${p.id}`}
                          className="block font-semibold hover:text-burgundy hover:underline"
                        >
                          <TruncatedText text={p.name} />
                        </Link>
                        <p className="text-xs text-muted-warm">
                          {p.menuItems.length} menu items · min {p.minGuests}{" "}
                          guests
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-4">
                    <TruncatedText text={p.businessName} className="font-medium" />
                    <TruncatedText text={p.managerName} className="text-xs text-muted-warm" />
                  </td>
                  <td className="px-3 py-4">
                    <Badge className="bg-[#FBEED3] text-burgundy">
                      {p.category}
                    </Badge>
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 font-semibold">
                    {bdt(p.pricePerPerson)}
                  </td>
                  <td className="px-3 py-4">{p.totalBookings}</td>
                  <td className="px-3 py-4">
                    <Badge
                      className={
                        p.isVisible === false
                          ? "bg-red-100 text-red-800"
                          : "bg-green-100 text-green-800"
                      }
                    >
                      {p.isVisible === false ? "Hidden" : "Visible"}
                    </Badge>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <div className="flex justify-end gap-1.5">
                      <button
                        aria-label="Toggle package visibility"
                        title="Toggle visibility"
                        onClick={() => {
                          void toggleVisible(p);
                        }}
                        className="rounded-full p-2 text-muted-warm hover:bg-[#F7EAD7] hover:text-burgundy"
                      >
                        {p.isVisible === false ? (
                          <EyeOff className="h-4.5 w-4.5" />
                        ) : (
                          <Eye className="h-4.5 w-4.5" />
                        )}
                      </button>
                      <button
                        aria-label="Delete package"
                        onClick={() => setDeleting(p)}
                        className="rounded-full p-2 text-muted-warm hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center text-muted-warm"
                  >
                    {packages === null
                      ? "Loading packages..."
                      : error
                        ? "Packages could not be loaded."
                        : packages.length === 0
                          ? "No packages yet. Packages created by catering managers will appear here."
                          : "No packages match your filters."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </TableScroll>
      </Card>
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this package?"
        message={`"${deleting?.name}" will be removed from the platform. On the server, packages with booking history are hidden instead of hard-deleted.`}
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          void confirmDelete();
        }}
      />
    </div>
  );
}
