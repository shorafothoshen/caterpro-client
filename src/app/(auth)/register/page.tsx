"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";
import { authClient, signIn, signUp } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { ImageUpload } from "@/components/ui/image-upload";
import { GoogleIcon } from "@/components/ui/google-icon";

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    image: "",
    password: "",
    confirm: "",
  });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const set =
    (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (form.password.length < 8) {
      toast({
        title: "Password too short",
        description: "Use at least 8 characters.",
        variant: "error",
      });
      return;
    }
    if (form.password !== form.confirm) {
      toast({
        title: "Passwords do not match",
        description: "Please re-enter the same password.",
        variant: "error",
      });
      return;
    }
    setLoading(true);
    try {
      const { error } = await signUp.email({
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone || undefined,
        image: form.image || undefined,
      });
      if (error) {
        toast({
          title: "Registration failed",
          description: error.message ?? "Please check your details.",
          variant: "error",
        });
        return;
      }
      toast({
        title: "Account created",
        description: "Welcome to CaterPro. You are registered as a Customer.",
        variant: "success",
      });
      // Fresh session before redirecting, same one-click fix as login:
      // a stale cookie-cached session made the dashboard guard bounce
      // the first attempt back to the login page.
      await authClient
        .getSession({ query: { disableCookieCache: true } })
        .catch(() => null);
      router.refresh();
      router.replace("/dashboard/customer");
    } catch {
      toast({
        title: "Server not reachable",
        description:
          "Could not reach the server. Please check your connection and try again in a moment.",
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  }
  async function handleGoogle() {
    try {
      const { error } = await signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/dashboard/customer`,
      });
      if (error)
        toast({
          title: "Google sign-up unavailable",
          description: error.message ?? "Please register with email.",
          variant: "error",
        });
    } catch {
      toast({
        title: "Server not reachable",
        description: "Google sign-up needs the auth server running.",
        variant: "error",
      });
    }
  }

  const field = (
    label: string,
    icon: React.ReactNode,
    input: React.ReactNode,
  ) => (
    <div>
      <Label>{label}</Label>
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-warm">
          {icon}
        </span>
        {input}
      </div>
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-2xl rounded-[28px] border border-border-warm border-t-4 border-t-burgundy bg-white p-7 shadow-[0_18px_50px_rgba(69,19,28,0.10)] sm:p-10">
      <h1 className="text-center font-heading text-4xl font-semibold text-charcoal">
        Create your <span className="italic text-burgundy">account</span>
      </h1>
      <p className="mt-2 text-center text-sm text-muted-warm">
        Join CaterPro and book catering for your next event
      </p>
      <form onSubmit={handleSubmit} className="mt-8 grid gap-4 sm:grid-cols-2">
        {field(
          "Full Name",
          <User className="h-4 w-4" />,
          <Input
            required
            value={form.name}
            onChange={set("name")}
            placeholder="e.g. Farhana Rahman"
            className="pl-10"
          />,
        )}
        {field(
          "Email Address",
          <Mail className="h-4 w-4" />,
          <Input
            required
            type="email"
            value={form.email}
            onChange={set("email")}
            placeholder="you@example.com"
            className="pl-10"
          />,
        )}
        <div>
          {field(
            "Phone Number",
            <Phone className="h-4 w-4" />,
            <Input
              value={form.phone}
              onChange={set("phone")}
              placeholder="+880 1XXXXXXXXX"
              className="pl-10"
            />,
          )}
          <p className="mt-1.5 text-[11px] leading-relaxed text-muted-warm">
            Used only for booking updates and event coordination.
          </p>
        </div>
        <ImageUpload
          compact
          label="Profile Photo (optional)"
          title="Add your profile photo"
          helper="Shown on your account and bookings. JPG or PNG, up to 10MB."
          name="caterpro-register"
          value={form.image}
          onChange={(url) => setForm((f) => ({ ...f, image: url }))}
        />
        <div>
          <Label>Password</Label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-warm" />
            <Input
              required
              type={show ? "text" : "password"}
              value={form.password}
              onChange={set("password")}
              placeholder="Create a password"
              className="px-10"
            />
            <button
              type="button"
              aria-label="Toggle password visibility"
              onClick={() => setShow((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-warm"
            >
              {show ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
        {field(
          "Confirm Password",
          <Lock className="h-4 w-4" />,
          <Input
            required
            type={show ? "text" : "password"}
            value={form.confirm}
            onChange={set("confirm")}
            placeholder="Re-enter your password"
            className="pl-10"
          />,
        )}
        <div className="flex items-start gap-3 rounded-2xl bg-[#FBEED3] px-4 py-3 text-sm text-charcoal sm:col-span-2">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-burgundy" />
          <p>
            You are registering as a <strong>Customer</strong>. Catering
            businesses join through partner approval by the admin.
          </p>
        </div>
        <label className="flex items-start gap-2.5 text-sm text-muted-warm sm:col-span-2">
          <input
            required
            type="checkbox"
            className="mt-0.5 h-4 w-4 accent-[#6B1F2A]"
          />
          <span>
            I agree to the{" "}
            <span className="font-semibold text-burgundy">
              Terms of Service
            </span>{" "}
            and{" "}
            <span className="font-semibold text-burgundy">Privacy Policy</span>.
          </span>
        </label>
        <Button
          type="submit"
          disabled={loading}
          className="w-full py-3 sm:col-span-2"
        >
          {loading ? "Creating account..." : "Create Account"}
        </Button>
      </form>
      <div className="my-6 flex items-center gap-4">
        <span className="h-px flex-1 bg-border-warm" />
        <span className="text-xs font-medium text-muted-warm">
          or sign up with
        </span>
        <span className="h-px flex-1 bg-border-warm" />
      </div>
      <Button variant="outline" onClick={handleGoogle} className="w-full py-3">
        <GoogleIcon className="h-5 w-5" />
        Continue with Google
      </Button>
      <p className="mt-6 text-center text-sm text-muted-warm">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-burgundy hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
