"use client";
import { useEffect, useMemo, useState } from "react";
import { Search, ShieldCheck } from "lucide-react";
import { loadAdminUsers } from "@/lib/api/admin";
import { updateAdminUser } from "@/lib/actions/users";
import { DataNotice } from "@/components/ui/data-notice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { TruncatedText } from "@/components/dashboard/truncated-text";
import { useToast } from "@/components/ui/use-toast";
import type { AdminUser } from "@/lib/types/users";

export function AuthorizeManagerModal({
  open,
  onClose,
  onAuthorized,
}: {
  open: boolean;
  onClose: () => void;
  onAuthorized: (manager: AdminUser) => void;
}) {
  const { toast } = useToast();
  const [customers, setCustomers] = useState<AdminUser[] | null>(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!open) return;
    let active = true;
    loadAdminUsers("customer")
      .then((result) => {
        if (!active) return;
        if (result.ok) setCustomers(result.data);
        else {
          setCustomers([]);
          setError(result.error);
        }
      })
      .catch(() => {
        if (active) {
          setCustomers([]);
          setError("Could not load customers from the server. Please try again in a moment.");
        }
      });
    return () => {
      active = false;
    };
  }, [open, reloadKey]);

  const filtered = useMemo(
    () =>
      (customers ?? []).filter(
        (u) =>
          u.name.toLowerCase().includes(search.toLowerCase()) ||
          u.email.toLowerCase().includes(search.toLowerCase()) ||
          (u.phone ?? "").includes(search)
      ),
    [customers, search]
  );

  async function authorize(customer: AdminUser) {
    setBusyId(customer.id);
    const result = await updateAdminUser(customer.id, { role: "manager" });
    setBusyId("");
    if (!result.ok || !result.data) {
      toast({
        title: "Could not authorize manager",
        description: result.ok ? "The server did not return the updated account." : result.error,
        variant: "error",
      });
      return;
    }
    setCustomers((list) => (list ?? []).filter((u) => u.id !== customer.id));
    onAuthorized({ ...customer, ...result.data, role: "manager" });
    toast({
      title: "Manager authorized",
      description: `${customer.name} is now a catering manager. They must log out and back in to see the manager dashboard.`,
      variant: "success",
    });
  }

  return (
    <Modal open={open} onClose={onClose} title="Authorize catering manager" wide>
      <div className="space-y-4">
        <p className="text-sm leading-6 text-muted-warm">
          Choose a registered customer to authorize as a catering manager. They must log out and
          back in after the role change to see the manager dashboard.
        </p>
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-warm" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers by name, email or phone..."
            className="rounded-full pl-10"
            aria-label="Search customers"
          />
        </div>

        {error && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex-1">
              <DataNotice message={error} />
            </div>
            <Button variant="outline" onClick={() => { setCustomers(null); setError(""); setReloadKey((key) => key + 1); }}>
              Retry
            </Button>
          </div>
        )}

        <div className="max-h-[50vh] space-y-2 overflow-y-auto pr-1">
          {customers === null &&
            Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}

          {customers !== null &&
            filtered.map((customer) => (
              <div
                key={customer.id}
                className="flex flex-wrap items-center gap-3 rounded-2xl border border-border-warm bg-white/60 px-4 py-3"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-burgundy font-heading font-semibold text-ivory">
                  {customer.name.charAt(0)}
                </span>
                <div className="min-w-0 flex-1">
                  <TruncatedText text={customer.name} className="font-semibold" />
                  <TruncatedText text={customer.email} className="text-xs text-muted-warm" />
                  <TruncatedText text={customer.phone || "-"} className="text-xs text-muted-warm" />
                </div>
                <Button
                  variant="saffron"
                  className="px-4 py-2"
                  disabled={busyId !== ""}
                  onClick={() => {
                    void authorize(customer);
                  }}
                >
                  <ShieldCheck className="h-4 w-4" />
                  {busyId === customer.id ? "Authorizing..." : "Authorize"}
                </Button>
              </div>
            ))}

          {customers !== null && filtered.length === 0 && !error && (
            <p className="rounded-2xl border border-dashed border-border-warm px-4 py-10 text-center text-sm text-muted-warm">
              {search
                ? "No customers match your search."
                : "No customers available to authorize. Ask the manager to register first, then authorize their account here."}
            </p>
          )}
        </div>

        <Button variant="outline" className="w-full py-3" onClick={onClose}>
          Close
        </Button>
      </div>
    </Modal>
  );
}
