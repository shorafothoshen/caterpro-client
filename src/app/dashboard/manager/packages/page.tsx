"use client";
import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff, Pencil, Plus, Search, Trash2, Users } from "lucide-react";
import { demoPackages, IMAGES } from "@/lib/demo-data";
import { createPackage, deletePackage, updatePackage } from "@/lib/actions/packages";
import { loadCategoryNames } from "@/lib/api/categories";
import { loadManagerPackages } from "@/lib/api/packages";
import { demoMode } from "@/lib/utils";
import { DataNotice } from "@/components/ui/data-notice";
import { CATEGORIES } from "@/lib/constants";
import { bdt } from "@/lib/formatters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/ui/empty-state";
import { ImageUpload } from "@/components/ui/image-upload";
import { useToast } from "@/components/ui/use-toast";
import type { CateringPackage, FoodCategory, MenuItem } from "@/lib/types/packages";

const FOOD_CATEGORIES: FoodCategory[] = [
  "Appetizer",
  "Main Course",
  "Dessert",
  "Beverage",
];
type Draft = {
  name: string;
  description: string;
  category: string;
  image: string;
  pricePerPerson: number;
  minGuests: number;
  menuItems: MenuItem[];
};
const emptyDraft = (): Draft => ({
  name: "",
  description: "",
  category: "Wedding",
  image: "",
  pricePerPerson: 500,
  minGuests: 50,
  menuItems: [{ name: "", description: "", foodCategory: "Main Course" }],
});

export default function ManagerPackagesPage() {
  const { toast } = useToast();
  const [packages, setPackages] = useState<CateringPackage[] | null>(null);
  const [source, setSource] = useState<"loading" | "real" | "demo">("loading");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  // Category options from GET /categories (built-in list as fallback).
  const [categoryNames, setCategoryNames] = useState<string[]>([...CATEGORIES]);
  useEffect(() => {
    loadCategoryNames(CATEGORIES)
      .then(setCategoryNames)
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    loadManagerPackages()
      .then((result) => {
        if (!active) return;
        if (result.ok) {
          setPackages(result.data);
          setSource("real");
        } else if (result.fallback && demoMode()) {
          setPackages(
            demoPackages.filter(
              (pkg) => pkg.businessName === "Dhaka Royal Catering",
            ),
          );
          setSource("demo");
        } else {
          setPackages([]);
          setSource("real");
          setError(result.error);
        }
      })
      .catch(() => {
        if (!active) return;
        if (demoMode()) {
          setPackages(
            demoPackages.filter(
              (pkg) => pkg.businessName === "Dhaka Royal Catering",
            ),
          );
          setSource("demo");
        } else {
          setPackages([]);
          setSource("real");
          setError("Could not load your packages. Please try again.");
        }
      });
    return () => {
      active = false;
    };
  }, []);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<CateringPackage | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<CateringPackage | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft());
  const filtered = (packages ?? []).filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()),
  );

  function openCreate() {
    setDraft(emptyDraft());
    setCreating(true);
  }
  function openEdit(p: CateringPackage) {
    setDraft({
      name: p.name,
      description: p.description,
      category: p.category,
      image: p.image,
      pricePerPerson: p.pricePerPerson,
      minGuests: p.minGuests,
      menuItems: p.menuItems.map((m) => ({ ...m })),
    });
    setEditing(p);
  }
  async function save(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    const menuItems = draft.menuItems.filter((m) => m.name.trim());
    if (!menuItems.length) {
      toast({
        title: "Add at least one menu item",
        description: "Every package needs its included menu items.",
        variant: "error",
      });
      return;
    }
    if (menuItems.some((m) => !m.description.trim())) {
      toast({
        title: "Menu item description needed",
        description:
          "The server requires a short description for every menu item.",
        variant: "error",
      });
      return;
    }
    const image = draft.image.trim() || IMAGES.banquet;
    const payload = {
      name: draft.name.trim(),
      description: draft.description.trim(),
      category: draft.category,
      image,
      images: [image],
      pricePerPerson: Number(draft.pricePerPerson),
      minGuests: Number(draft.minGuests),
      menuItems,
    };
    setSaving(true);
    const result = editing
      ? await updatePackage(editing.id, payload)
      : await createPackage(payload);
    setSaving(false);
    if (!result.ok) {
      toast({
        title: editing
          ? "Could not update package"
          : "Could not create package",
        description: result.error,
        variant: "error",
      });
      return;
    }
    if (result.demo) {
      if (editing) {
        setPackages((list) =>
          (list ?? []).map((pkg) =>
            pkg.id === editing.id
              ? {
                  ...pkg,
                  ...draft,
                  menuItems,
                  image,
                  images: [image, ...pkg.images.slice(1)],
                }
              : pkg,
          ),
        );
        setEditing(null);
      } else {
        const created: CateringPackage = {
          id: `pkg-${Date.now()}`,
          ...draft,
          menuItems,
          image,
          images: [image],
          managerName: "Rafiqul Islam",
          businessName: "Dhaka Royal Catering",
          location: "Dhanmondi, Dhaka",
          rating: 5,
          totalReviews: 0,
          totalBookings: 0,
          isAvailable: true,
          isVisible: true,
        };
        setPackages((list) => [created, ...(list ?? [])]);
        setCreating(false);
      }
      toast({
        title: "Demo mode preview",
        description:
          "The change was applied locally only. Nothing was sent to a server.",
        variant: "success",
      });
      return;
    }
    if (result.data) {
      const saved = result.data;
      setPackages((list) =>
        editing
          ? (list ?? []).map((pkg) => (pkg.id === editing.id ? saved : pkg))
          : [saved, ...(list ?? [])],
      );
    }
    toast({
      title: editing ? "Package updated" : "Package created",
      description: editing
        ? `${draft.name} has been saved.`
        : `${draft.name} is now live for customers.`,
      variant: "success",
    });
    setEditing(null);
    setCreating(false);
  }

  async function toggleAvailability(pkg: CateringPackage) {
    const result = await updatePackage(pkg.id, {
      isAvailable: !pkg.isAvailable,
    });
    if (!result.ok) {
      toast({
        title: "Could not update availability",
        description: result.error,
        variant: "error",
      });
      return;
    }
    setPackages((list) =>
      (list ?? []).map((x) =>
        x.id === pkg.id ? { ...x, isAvailable: !x.isAvailable } : x,
      ),
    );
    toast({
      title: result.demo
        ? "Demo mode preview"
        : pkg.isAvailable
          ? "Package unavailable"
          : "Package available",
      description: result.demo
        ? "The change was applied locally only."
        : `${pkg.name} is now ${pkg.isAvailable ? "unavailable" : "available"} for booking.`,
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
      title: result.demo ? "Demo mode preview" : "Package deleted",
      description: result.demo
        ? "The package was removed locally only."
        : "The package has been removed from your list.",
      variant: "success",
    });
  }
  const setItem = (i: number, patch: Partial<MenuItem>) =>
    setDraft((d) => ({
      ...d,
      menuItems: d.menuItems.map((m, idx) =>
        idx === i ? { ...m, ...patch } : m,
      ),
    }));

  const form = (
    <form onSubmit={save} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label>Package Name</Label>
          <Input
            required
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            placeholder="e.g. Royal Wedding Feast"
          />
        </div>
        <div>
          <Label>Category</Label>
          <Select
            value={draft.category}
            onChange={(e) => setDraft({ ...draft, category: e.target.value })}
          >
            {[
              ...categoryNames,
              ...(categoryNames.includes(draft.category)
                ? []
                : [draft.category]),
            ].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
        </div>
        <div>
          <Label>Price Per Person (BDT)</Label>
          <Input
            required
            type="number"
            min={1}
            value={draft.pricePerPerson}
            onChange={(e) =>
              setDraft({ ...draft, pricePerPerson: Number(e.target.value) })
            }
          />
        </div>
        <div>
          <Label>Minimum Guests</Label>
          <Input
            required
            type="number"
            min={1}
            value={draft.minGuests}
            onChange={(e) =>
              setDraft({ ...draft, minGuests: Number(e.target.value) })
            }
          />
        </div>
      </div>
      <ImageUpload
        label="Package Image"
        name="caterpro-package"
        value={draft.image}
        onChange={(url) => setDraft({ ...draft, image: url })}
      />
      <div>
        <Label>Description</Label>
        <Textarea
          rows={3}
          required
          value={draft.description}
          onChange={(e) => setDraft({ ...draft, description: e.target.value })}
          placeholder="What makes this package special?"
        />
      </div>
      <div>
        <div className="flex items-center justify-between">
          <Label>Included Menu Items</Label>
          <Button
            type="button"
            variant="outline"
            className="px-3.5 py-1.5 text-xs"
            onClick={() =>
              setDraft((d) => ({
                ...d,
                menuItems: [
                  ...d.menuItems,
                  { name: "", description: "", foodCategory: "Main Course" },
                ],
              }))
            }
          >
            <Plus className="h-3.5 w-3.5" /> Add Item
          </Button>
        </div>
        <div className="space-y-3">
          {draft.menuItems.map((item, i) => (
            <div
              key={i}
              className="grid gap-2 rounded-2xl border border-border-warm bg-white p-3 sm:grid-cols-[1fr_1fr_150px_auto]"
            >
              <Input
                required
                value={item.name}
                onChange={(e) => setItem(i, { name: e.target.value })}
                placeholder="Item name"
                aria-label="Menu item name"
              />
              <Input
                value={item.description}
                onChange={(e) => setItem(i, { description: e.target.value })}
                placeholder="Short description"
                aria-label="Menu item description"
              />
              <Select
                value={item.foodCategory}
                onChange={(e) =>
                  setItem(i, { foodCategory: e.target.value as FoodCategory })
                }
                aria-label="Food category"
              >
                {FOOD_CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </Select>
              <button
                type="button"
                aria-label="Remove menu item"
                disabled={draft.menuItems.length === 1}
                onClick={() =>
                  setDraft((d) => ({
                    ...d,
                    menuItems: d.menuItems.filter((_, idx) => idx !== i),
                  }))
                }
                className="flex items-center justify-center rounded-xl px-2 text-red-700 hover:bg-red-50 disabled:opacity-30"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <div className="sm:col-span-4">
                <ImageUpload
                  compact
                  label=""
                  name="caterpro-menu-item"
                  value={item.image ?? ""}
                  onChange={(url) => setItem(i, { image: url })}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
      <Button type="submit" disabled={saving} className="w-full py-3">
        {saving ? "Saving..." : editing ? "Save Package" : "Create Package"}
      </Button>
    </form>
  );

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative sm:w-80">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-warm" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search my packages..."
            className="rounded-full pl-10"
            aria-label="Search my packages"
          />
        </div>
        <Button variant="saffron" onClick={openCreate}>
          <Plus className="h-4 w-4" /> Create New Package
        </Button>
      </div>
      {error && (
        <div className="mt-5">
          <DataNotice message={error} />
        </div>
      )}
      {source === "real" &&
        packages !== null &&
        packages.length === 0 &&
        !error && (
          <div className="mt-5">
            <DataNotice message="No packages belong to your manager account yet. The seeded demo packages use a placeholder managerId, so they do not appear here - create your first package below, or update the seeded package managerId in Atlas to your user id." />
          </div>
        )}
      <Card className="mt-5 overflow-hidden">
        <h2 className="px-5 pb-2 pt-5 font-heading text-2xl font-semibold">
          My Packages{" "}
          <span className="text-base font-normal text-muted-warm">
            ({filtered.length})
          </span>
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr className="border-b border-border-warm bg-ivory/70 text-xs font-bold tracking-wide text-muted-warm">
                <th className="px-5 py-3.5">PACKAGE</th>
                <th className="px-3 py-3.5">CATEGORY</th>
                <th className="px-3 py-3.5">PRICE / PERSON</th>
                <th className="px-3 py-3.5">MIN GUESTS</th>
                <th className="px-3 py-3.5">MENU ITEMS</th>
                <th className="px-3 py-3.5">STATUS</th>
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
                        <p className="font-semibold">{p.name}</p>
                        <p className="text-xs text-muted-warm">
                          {p.totalBookings} bookings · {p.rating.toFixed(1)}{" "}
                          rating
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-4">
                    <Badge className="bg-[#FBEED3] text-burgundy">
                      {p.category}
                    </Badge>
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 font-semibold">
                    {bdt(p.pricePerPerson)}
                  </td>
                  <td className="px-3 py-4">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-4 w-4 text-muted-warm" />
                      {p.minGuests}
                    </span>
                  </td>
                  <td className="px-3 py-4">{p.menuItems.length} items</td>
                  <td className="px-3 py-4">
                    <Badge
                      className={
                        p.isAvailable
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }
                    >
                      {p.isAvailable ? "Available" : "Unavailable"}
                    </Badge>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <div className="flex justify-end gap-1.5">
                      <button
                        aria-label="Toggle availability"
                        title="Toggle availability"
                        onClick={() => {
                          void toggleAvailability(p);
                        }}
                        className="rounded-full p-2 text-muted-warm hover:bg-[#F7EAD7] hover:text-burgundy"
                      >
                        {p.isAvailable ? (
                          <Eye className="h-4.5 w-4.5" />
                        ) : (
                          <EyeOff className="h-4.5 w-4.5" />
                        )}
                      </button>
                      <button
                        aria-label="Edit package"
                        onClick={() => openEdit(p)}
                        className="rounded-full p-2 text-muted-warm hover:bg-[#F7EAD7] hover:text-burgundy"
                      >
                        <Pencil className="h-4.5 w-4.5" />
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
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="p-5">
            <EmptyState
              title={
                packages === null ? "Loading packages" : "No packages found"
              }
              message={
                packages === null
                  ? "Please wait while your packages load."
                  : "Create your first catering package with its included menu items."
              }
              action={
                packages === null ? undefined : (
                  <Button onClick={openCreate}>Create New Package</Button>
                )
              }
            />
          </div>
        )}
      </Card>

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        title="Create catering package"
        wide
      >
        {form}
      </Modal>
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit catering package"
        wide
      >
        {form}
      </Modal>
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this package?"
        message={`"${deleting?.name}" will be removed. Packages with existing bookings are hidden instead of deleted on the server, so booking history stays safe.`}
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          void confirmDelete();
        }}
      />
    </div>
  );
}
