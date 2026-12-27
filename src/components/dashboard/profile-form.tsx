"use client";
import { useEffect, useState, type FormEvent } from "react";
import { Camera, Save } from "lucide-react";
import { loadMyProfile } from "@/lib/api/users";
import { updateMyProfile } from "@/lib/actions/users";
import { useSession } from "@/lib/auth-client";
import { demoMode } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DataNotice } from "@/components/ui/data-notice";
import { useToast } from "@/components/ui/use-toast";
import type { UserProfile } from "@/lib/types/users";

const demoProfile = (business: boolean): UserProfile => ({
  id: "demo",
  name: business ? "Rafiqul Islam" : "Shorafot Hossain",
  email: business ? "rafiqul@dhakaroyal.com" : "shorafot@gmail.com",
  phone: "+880 1700-000000",
  role: business ? "manager" : "customer",
  image: "",
  businessName: business ? "Dhaka Royal Catering" : "",
  businessDescription: business
    ? "Premium wedding and corporate catering across Dhaka, known for royal biryani, live kebab counters and professional service."
    : "",
  address: business ? "House 12, Road 5, Dhanmondi, Dhaka" : "Dhaka, Bangladesh",
  isActive: true,
});

export function ProfileForm({ business = false }: { business?: boolean }) {
  const { toast } = useToast();
  const { data: session } = useSession();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [source, setSource] = useState<"loading" | "real" | "demo">("loading");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    loadMyProfile().then((result) => {
      if (!active) return;
      if (result.ok) {
        // Fill gaps from the session so a fresh account still shows its
        // registered name and email before the first profile save.
        setProfile({
          ...result.data,
          name: result.data.name || session?.user?.name || "",
          email: result.data.email || session?.user?.email || "",
        });
        setSource("real");
      } else if (result.fallback && demoMode()) {
        setProfile(demoProfile(business));
        setSource("demo");
      } else {
        setProfile({
          ...demoProfile(business),
          id: session?.user?.id ?? "",
          name: session?.user?.name ?? "",
          email: session?.user?.email ?? "",
          phone: "",
          businessName: "",
          businessDescription: "",
          address: "",
        });
        setSource("real");
        setError(result.error);
      }
    }).catch(() => {
      if (!active) return;
      if (demoMode()) { setProfile(demoProfile(business)); setSource("demo"); }
      else setError("Could not load your profile. Please try again.");
    });
    return () => { active = false; };
    // session identity only fills gaps on first load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [business]);

  const set = (patch: Partial<UserProfile>) =>
    setProfile((current) => (current ? { ...current, ...patch } : current));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!profile || saving) return;
    setSaving(true);
    const result = await updateMyProfile({
      name: profile.name.trim(),
      phone: profile.phone.trim(),
      address: profile.address.trim(),
      ...(business
        ? {
            businessName: profile.businessName.trim(),
            businessDescription: profile.businessDescription.trim(),
            image: profile.image.trim(),
          }
        : {}),
    });
    setSaving(false);
    if (!result.ok) {
      toast({ title: "Could not save profile", description: result.error, variant: "error" });
      return;
    }
    if (result.data) setProfile(result.data);
    toast({
      title: result.demo ? "Demo mode preview" : "Profile updated",
      description: result.demo
        ? "The change was applied locally only. Nothing was sent to a server."
        : "Your changes have been saved.",
      variant: "success",
    });
  }

  const displayName = business
    ? profile?.businessName || profile?.name || "Your business"
    : profile?.name || "Your profile";
  const subtitle = business
    ? `Catering Manager${profile?.address ? ` · ${profile.address}` : ""}`
    : `Customer${profile?.address ? ` · ${profile.address}` : ""}`;

  return (
    <div className="space-y-6">
      {error && <DataNotice message={error} />}
      <div className="grid items-start gap-6 xl:grid-cols-[340px_1fr]">
        <Card className="p-7 text-center">
          <div className="relative mx-auto w-fit">
            <span className="flex h-32 w-32 items-center justify-center rounded-full bg-burgundy font-heading text-5xl font-semibold text-ivory">{(displayName || "C").charAt(0)}</span>
            <button aria-label="Change profile photo" onClick={() => toast({
              title: "Photo upload is not available yet",
              description: business
                ? "Paste a business image URL in the form and save. Direct upload is not built yet."
                : "Direct photo upload is not built yet, so your initial is shown instead.",
              variant: "error",
            })}
              className="absolute bottom-1 right-1 flex h-10 w-10 items-center justify-center rounded-full bg-saffron text-maroon-dark shadow"><Camera className="h-5 w-5" /></button>
          </div>
          <h2 className="mt-4 font-heading text-2xl font-semibold">{source === "loading" ? "Loading..." : displayName}</h2>
          <p className="text-sm text-muted-warm">{subtitle}</p>
          <span className="mt-4 inline-block rounded-full bg-[#FBEED3] px-3.5 py-1.5 text-xs font-bold text-burgundy">{business ? "VERIFIED PARTNER" : "CUSTOMER ACCOUNT"}</span>
        </Card>
        <Card className="p-7">
          <h2 className="font-heading text-2xl font-semibold">{business ? "Business Information" : "Account Information"}</h2>
          <form onSubmit={onSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
            <div><Label>Full Name</Label><Input value={profile?.name ?? ""} onChange={(e) => set({ name: e.target.value })} required disabled={!profile} /></div>
            <div><Label>Email Address</Label><Input type="email" value={profile?.email ?? ""} readOnly disabled={!profile} title="Email is your login and cannot be changed here" /></div>
            <div><Label>Phone Number</Label><Input value={profile?.phone ?? ""} onChange={(e) => set({ phone: e.target.value })} disabled={!profile} placeholder="+880 1XXX-XXXXXX" /></div>
            <div><Label>{business ? "Business Address" : "Address"}</Label><Input value={profile?.address ?? ""} onChange={(e) => set({ address: e.target.value })} disabled={!profile} /></div>
            {business && <>
              <div><Label>Business Name</Label><Input value={profile?.businessName ?? ""} onChange={(e) => set({ businessName: e.target.value })} required disabled={!profile} /></div>
              <div><Label>Business Image URL</Label><Input value={profile?.image ?? ""} onChange={(e) => set({ image: e.target.value })} placeholder="https://..." disabled={!profile} /></div>
              <div className="sm:col-span-2"><Label>Business Description</Label>
                <Textarea rows={4} value={profile?.businessDescription ?? ""} onChange={(e) => set({ businessDescription: e.target.value })} disabled={!profile} /></div>
            </>}
            <div className="sm:col-span-2"><Button type="submit" disabled={saving || !profile}><Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Changes"}</Button></div>
          </form>
        </Card>
      </div>
    </div>
  );
}
