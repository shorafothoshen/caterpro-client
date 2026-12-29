"use client";
import { useEffect, useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { loadAdminUsers } from "@/lib/api/admin";
import { updateAdminUser } from "@/lib/actions/users";
import { DataNotice } from "@/components/ui/data-notice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { TableScroll } from "@/components/dashboard/table-scroll";
import { TruncatedText } from "@/components/dashboard/truncated-text";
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
      else { setUsers([]); setError(result.error); }
    }).catch(() => { if (active) { setUsers([]); setError("Could not load users from the server. Please try again in a moment."); } });
    return () => { active = false; };
  }, [role]);
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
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
      title: "Role updated",
      description: `User is now a ${next}. They must log out and back in to see the ${next} dashboard.`,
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
      title: "Account status updated",
      description: "The change takes effect immediately.",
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
      {error && <div className="mt-5 flex flex-wrap items-center gap-3"><div className="flex-1"><DataNotice message={error} /></div><Button variant="outline" onClick={() => window.location.reload()}>Retry</Button></div>}
      <Card className="mt-5 overflow-hidden">
        <h2 className="px-5 pb-2 pt-5 font-heading text-2xl font-semibold">{role === "manager" ? "Catering Managers" : "Customers"} <span className="text-base font-normal text-muted-warm">({filtered.length})</span></h2>
        <TableScroll label="Users table"><table className="w-full min-w-[860px] text-left text-sm">
          <thead><tr className="border-b border-border-warm bg-ivory/70 text-xs font-bold tracking-wide text-muted-warm">
            <th className="px-5 py-3.5">{role === "manager" ? "MANAGER / BUSINESS" : "CUSTOMER"}</th><th className="px-3 py-3.5">CONTACT</th>
            <th className="px-3 py-3.5">LOCATION</th><th className="px-3 py-3.5">BOOKINGS</th><th className="px-3 py-3.5">STATUS</th>
            <th className="px-3 py-3.5">ROLE</th><th className="px-5 py-3.5 text-right">ACTION</th></tr></thead>
          <tbody>
            {filtered.map((u) => (
              <tr key={u.id} className="border-b border-border-warm/70 last:border-0 hover:bg-ivory/60">
                <td className="px-5 py-4"><div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-burgundy font-heading font-semibold text-ivory">{u.name.charAt(0)}</span>
                  <div className="min-w-0"><TruncatedText text={u.name} className="font-semibold" /><TruncatedText text={u.businessName ?? (u.joined ? `Joined ${u.joined}` : "CaterPro account")} className="text-xs text-muted-warm" /></div></div></td>
                <td className="px-3 py-4"><TruncatedText text={u.email} className="max-w-[240px]" /><TruncatedText text={u.phone || "-"} className="text-xs text-muted-warm" /></td>
                <td className="px-3 py-4"><TruncatedText text={u.location || "-"} className="max-w-[180px]" /></td>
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
            {users === null && Array.from({ length: 4 }).map((_, i) => (
              <tr key={i} className="border-b border-border-warm/70 last:border-0"><td colSpan={7} className="px-5 py-4"><Skeleton className="h-10 w-full" /></td></tr>
            ))}
            {users !== null && filtered.length === 0 && !error && <tr><td colSpan={7} className="px-5 py-12 text-center text-muted-warm">{search ? `No ${role}s match your search.` : `No ${role}s yet. Accounts will appear here once they register.`}</td></tr>}
          </tbody></table></TableScroll>
      </Card>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Authorize catering manager">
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
      </Modal>
    </div>
  );
}
