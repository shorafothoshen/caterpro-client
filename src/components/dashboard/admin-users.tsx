"use client";
import { useEffect, useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { demoUsers } from "@/lib/demo-data";
import { loadAdminUsers } from "@/lib/api/admin";
import { updateAdminUser } from "@/lib/actions/users";
import { demoMode } from "@/lib/utils";
import { DataNotice } from "@/components/ui/data-notice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import type { AdminUser, Role } from "@/lib/types/users";

export function AdminUsers({ role }: { role: "manager" | "customer" }) {
  const { toast } = useToast();
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    loadAdminUsers(role).then((result) => {
      if (!active) return;
      if (result.ok) setUsers(result.data);
      else if (result.fallback && demoMode()) setUsers(demoUsers.filter((u) => u.role === role));
      else { setUsers([]); setError(result.error); }
    }).catch(() => { if (active) setUsers(demoMode() ? demoUsers.filter((u) => u.role === role) : []); });
    return () => { active = false; };
  }, [role]);
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", businessName: "" });
  const filtered = useMemo(() => (users ?? []).filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())), [users, search]);

  async function changeRole(id: string, next: Role) {
    const result = await updateAdminUser(id, { role: next });
    if (!result.ok) {
      toast({ title: "Could not update role", description: result.error, variant: "error" });
      return;
    }
    setUsers((list) => (list ?? []).filter((u) => u.id !== id));
    toast({
      title: result.demo ? "Demo mode preview" : "Role updated",
      description: result.demo
        ? "The change was applied locally only."
        : `User is now a ${next}. They must log out and back in to see the ${next} dashboard.`,
      variant: "success",
    });
  }
  async function toggleActive(user: AdminUser) {
    const result = await updateAdminUser(user.id, { isActive: !user.isActive });
    if (!result.ok) {
      toast({ title: "Could not update account status", description: result.error, variant: "error" });
      return;
    }
    setUsers((list) => (list ?? []).map((u) => u.id === user.id ? { ...u, isActive: !u.isActive } : u));
    toast({
      title: result.demo ? "Demo mode preview" : "Account status updated",
      description: result.demo ? "The change was applied locally only." : "The change takes effect immediately.",
      variant: "success",
    });
  }

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative sm:w-80"><Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-warm" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={`Search ${role}s by name or email...`} className="rounded-full pl-10" aria-label={`Search ${role}s`} /></div>
        {role === "manager" && <Button variant="saffron" onClick={() => setAddOpen(true)}><Plus className="h-4 w-4" /> Authorize Manager</Button>}
      </div>
      {error && <div className="mt-5"><DataNotice message={error} /></div>}
      <Card className="mt-5 overflow-hidden">
        <h2 className="px-5 pb-2 pt-5 font-heading text-2xl font-semibold">{role === "manager" ? "Catering Managers" : "Customers"} <span className="text-base font-normal text-muted-warm">({filtered.length})</span></h2>
        <div className="overflow-x-auto"><table className="w-full min-w-[860px] text-left text-sm">
          <thead><tr className="border-b border-border-warm bg-ivory/70 text-xs font-bold tracking-wide text-muted-warm">
            <th className="px-5 py-3.5">{role === "manager" ? "MANAGER / BUSINESS" : "CUSTOMER"}</th><th className="px-3 py-3.5">CONTACT</th>
            <th className="px-3 py-3.5">LOCATION</th><th className="px-3 py-3.5">BOOKINGS</th><th className="px-3 py-3.5">STATUS</th>
            <th className="px-3 py-3.5">ROLE</th><th className="px-5 py-3.5 text-right">ACTION</th></tr></thead>
          <tbody>
            {filtered.map((u) => (
              <tr key={u.id} className="border-b border-border-warm/70 last:border-0 hover:bg-ivory/60">
                <td className="px-5 py-4"><div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-burgundy font-heading font-semibold text-ivory">{u.name.charAt(0)}</span>
                  <div><p className="font-semibold">{u.name}</p><p className="text-xs text-muted-warm">{u.businessName ?? (u.joined ? `Joined ${u.joined}` : "CaterPro account")}</p></div></div></td>
                <td className="px-3 py-4"><p>{u.email}</p><p className="text-xs text-muted-warm">{u.phone || "-"}</p></td>
                <td className="px-3 py-4">{u.location || "-"}</td>
                <td className="px-3 py-4 font-semibold">{u.totalBookings ?? "-"}</td>
                <td className="px-3 py-4"><Badge className={u.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>{u.isActive ? "Active" : "Deactivated"}</Badge></td>
                <td className="px-3 py-4">
                  <Select value={u.role} onChange={(e) => { void changeRole(u.id, e.target.value as Role); }} className="w-32 py-1.5 capitalize" aria-label={`Change role for ${u.name}`}>
                    <option value="customer">Customer</option><option value="manager">Manager</option><option value="admin">Admin</option>
                  </Select></td>
                <td className="px-5 py-4 text-right">
                  <Button variant={u.isActive ? "outline" : "primary"} className="px-4 py-2" onClick={() => { void toggleActive(u); }}>{u.isActive ? "Deactivate" : "Activate"}</Button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={7} className="px-5 py-12 text-center text-muted-warm">{users === null ? `Loading ${role}s...` : `No ${role}s match your search.`}</td></tr>}
          </tbody></table></div>
      </Card>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Authorize catering manager">
        {demoMode() ? (
          <>
            <p className="text-sm leading-6 text-muted-warm">Manager accounts are created only with admin authorization. The manager will sign in with this email and get the manager dashboard.</p>
            <form className="mt-5 space-y-4" onSubmit={(e) => {
              e.preventDefault();
              setUsers((list) => [{ id: `u-${Date.now()}`, name: form.name, email: form.email, phone: "+880 1700-000000", role: "manager", businessName: form.businessName, location: "Dhaka", isActive: true, joined: new Date().toISOString().slice(0, 10), totalBookings: 0 }, ...(list ?? [])]);
              setAddOpen(false); setForm({ name: "", email: "", businessName: "" });
              toast({ title: "Demo mode preview", description: "The manager was added locally only. Nothing was sent to a server.", variant: "success" });
            }}>
              <div><Label>Manager Name</Label><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" /></div>
              <div><Label>Email Address</Label><Input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="manager@business.com" /></div>
              <div><Label>Business Name</Label><Input required value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} placeholder="e.g. Dhaka Royal Catering" /></div>
              <Button type="submit" className="w-full py-3">Authorize Manager</Button>
            </form>
          </>
        ) : (
          <div className="space-y-4">
            <p className="text-sm leading-6 text-muted-warm">
              For security, an admin cannot create another person&apos;s account or password here.
              Ask the catering manager to register first with their own email (they start as a customer),
              then open the Customers page, find their account, and change their role to Manager.
            </p>
            <p className="text-sm leading-6 text-muted-warm">
              After the role change they must log out and back in, then complete their business profile
              and create their first package from the manager dashboard.
            </p>
            <Button className="w-full py-3" onClick={() => setAddOpen(false)}>Got it</Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
