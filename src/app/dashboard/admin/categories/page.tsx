"use client";
import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { categories as demoCategories, demoPackages } from "@/lib/demo-data";
import { createCategory, deleteCategory, updateCategory } from "@/lib/actions/categories";
import { loadCategories } from "@/lib/api/categories";
import { demoMode } from "@/lib/utils";
import { DataNotice } from "@/components/ui/data-notice";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import type { Category } from "@/lib/types/packages";

export default function AdminCategoriesPage() {
  const { toast } = useToast();
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [source, setSource] = useState<"real" | "demo">("real");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    loadCategories()
      .then((result) => {
        if (!active) return;
        if (result.ok) {
          setCategories(result.data);
          setSource("real");
        } else if (result.fallback && demoMode()) {
          setCategories(demoCategories);
          setSource("demo");
        } else {
          setCategories([]);
          setError(result.error);
        }
      })
      .catch(() => {
        if (active) {
          setCategories(demoMode() ? demoCategories : []);
          if (demoMode()) setSource("demo");
        }
      });
    return () => {
      active = false;
    };
  }, []);
  const [editing, setEditing] = useState<Category | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [form, setForm] = useState({ name: "", description: "", image: "" });
  const countFor = (c: Category) =>
    source === "demo"
      ? demoPackages.filter((p) => p.category === c.name).length
      : c.packageCount;

  function openCreate() {
    setForm({ name: "", description: "", image: "" });
    setCreating(true);
  }
  function openEdit(c: Category) {
    setForm({ name: c.name, description: c.description, image: c.image });
    setEditing(c);
  }
  async function save(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      image: form.image.trim(),
    };
    const result = editing
      ? await updateCategory(editing.id, payload)
      : await createCategory(payload);
    setSaving(false);
    if (!result.ok) {
      toast({
        title: editing
          ? "Could not update category"
          : "Could not create category",
        description: result.error,
        variant: "error",
      });
      return;
    }
    if (result.demo) {
      if (editing) {
        setCategories((list) =>
          (list ?? []).map((c) =>
            c.id === editing.id
              ? {
                  ...c,
                  ...form,
                  slug: form.name.toLowerCase().replace(/\s+/g, "-"),
                }
              : c,
          ),
        );
        setEditing(null);
      } else {
        setCategories((list) => [
          ...(list ?? []),
          {
            id: `cat-${Date.now()}`,
            ...form,
            slug: form.name.toLowerCase().replace(/\s+/g, "-"),
            image: form.image || demoCategories[0].image,
            packageCount: 0,
          },
        ]);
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
      setCategories((list) =>
        editing
          ? (list ?? []).map((c) =>
              c.id === editing.id
                ? { ...saved, packageCount: c.packageCount }
                : c,
            )
          : [...(list ?? []), saved],
      );
    }
    toast({
      title: editing ? "Category updated" : "Category created",
      description: `${form.name} has been saved.`,
      variant: "success",
    });
    setEditing(null);
    setCreating(false);
  }
  async function confirmDelete() {
    if (!deleting) return;
    const target = deleting;
    const result = await deleteCategory(target.id);
    if (!result.ok) {
      setDeleting(null);
      toast({
        title: "Could not delete category",
        description: result.error,
        variant: "error",
      });
      return;
    }
    setCategories((l) => (l ?? []).filter((c) => c.id !== target.id));
    setDeleting(null);
    toast({
      title: result.demo ? "Demo mode preview" : "Category deleted",
      description: result.demo
        ? "The category was removed locally only."
        : "The category has been removed.",
      variant: "success",
    });
  }
  const formEl = (
    <form onSubmit={save} className="space-y-4">
      <div>
        <Label>Category Name</Label>
        <Input
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="e.g. Wedding"
        />
      </div>
      <div>
        <Label>Image URL</Label>
        <Input
          value={form.image}
          onChange={(e) => setForm({ ...form, image: e.target.value })}
          placeholder="https://images.unsplash.com/..."
        />
      </div>
      <div>
        <Label>Description</Label>
        <Textarea
          rows={3}
          required
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Short description shown on the home page"
        />
      </div>
      <Button type="submit" disabled={saving} className="w-full py-3">
        {saving ? "Saving..." : editing ? "Save Category" : "Create Category"}
      </Button>
    </form>
  );

  return (
    <div>
      <div className="flex justify-end">
        <Button variant="saffron" onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Category
        </Button>
      </div>
      {error && (
        <div className="mt-5">
          <DataNotice message={error} />
        </div>
      )}
      {categories === null && (
        <p className="mt-5 text-center text-sm text-muted-warm">
          Loading categories...
        </p>
      )}
      {categories !== null && categories.length === 0 && !error && (
        <p className="mt-5 rounded-3xl border border-dashed border-border-warm bg-white px-6 py-14 text-center text-muted-warm">
          No categories yet. Add the first catering category to get started.
        </p>
      )}
      <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
        {(categories ?? []).map((c) => (
          <Card key={c.id} className="overflow-hidden">
            <Image
              src={c.image}
              alt={c.name}
              width={600}
              height={500}
              className="arch-sm mx-auto mt-5 h-44 w-[calc(100%-2.5rem)] object-cover"
            />
            <div className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-heading text-[22px] font-semibold">
                    {c.name}
                  </h2>
                  <p className="text-xs font-semibold text-burgundy">
                    {countFor(c)} packages
                  </p>
                </div>
                <div className="flex gap-1">
                  <button
                    aria-label="Edit category"
                    onClick={() => openEdit(c)}
                    className="rounded-full p-2 text-muted-warm hover:bg-[#F7EAD7] hover:text-burgundy"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    aria-label="Delete category"
                    onClick={() => setDeleting(c)}
                    className="rounded-full p-2 text-muted-warm hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="mt-2 text-sm leading-6 text-muted-warm">
                {c.description}
              </p>
            </div>
          </Card>
        ))}
      </div>
      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        title="Create category"
      >
        {formEl}
      </Modal>
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit category"
      >
        {formEl}
      </Modal>
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this category?"
        message={`"${deleting?.name}" will be removed. On the server, a category with packages cannot be deleted until those packages are moved.`}
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          void confirmDelete();
        }}
      />
    </div>
  );
}
