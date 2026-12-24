"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { authClient, signIn } from "@/lib/auth-client";
import { IMAGES } from "@/lib/demo-data";
import { dashboardPathForRole, demoMode } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const { data, error } = await signIn.email({ email, password });
      if (error) {
        toast({
          title: "Login failed",
          description: error.message ?? "Invalid email or password.",
          variant: "error",
        });
        return;
      }
      toast({
        title: "Welcome back",
        description: "You are signed in to CaterPro.",
        variant: "success",
      });
      // Land on the dashboard for the account role, not always customer.
      let role: unknown = (data?.user as { role?: unknown } | undefined)?.role;
      if (!role) {
        const session = await authClient.getSession().catch(() => null);
        role = (session?.data?.user as { role?: unknown } | undefined)?.role;
      }
      router.push(dashboardPathForRole(role));
      router.refresh();
    } catch {
      toast({
        title: "Server not reachable",
        description:
          "Check the auth env vars in .env.local (MONGODB_URI, BETTER_AUTH_SECRET), or preview the design in demo mode.",
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  }
  async function handleGoogle() {
    setGoogleLoading(true);
    try {
      // The role is not known before Google returns, so the callback
      // lands on the customer dashboard and the dashboard shell moves
      // manager/admin accounts to their own dashboard from there.
      const { error } = await signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/dashboard/customer`,
      });
      if (error) {
        setGoogleLoading(false);
        toast({
          title: "Google sign-in unavailable",
          description: error.message ?? "Please use email and password.",
          variant: "error",
        });
      }
    } catch {
      setGoogleLoading(false);
      toast({
        title: "Server not reachable",
        description:
          "Google sign-in needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local.",
        variant: "error",
      });
    }
  }

  return (
    <div className="mx-auto w-full max-w-md overflow-hidden rounded-[28px] border border-border-warm border-t-4 border-t-burgundy bg-white shadow-[0_18px_50px_rgba(69,19,28,0.10)]">
      <div className="px-6 pt-6">
        <Image
          src={IMAGES.hero}
          alt="Wedding buffet"
          width={900}
          height={420}
          className="arch h-44 w-full object-cover"
        />
      </div>
      <div className="p-7 sm:p-9">
        <h1 className="text-center font-heading text-4xl font-semibold text-charcoal">
          Welcome <span className="italic text-burgundy">back</span>
        </h1>
        <p className="mt-2 text-center text-sm text-muted-warm">
          Sign in to manage your catering bookings
        </p>
        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <Label htmlFor="email">Email Address</Label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-warm" />
              <Input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="pl-10"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-warm" />
              <Input
                id="password"
                type={show ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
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
          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                defaultChecked
                className="h-4 w-4 accent-[#6B1F2A]"
              />{" "}
              Remember me
            </label>
            <button
              type="button"
              onClick={() =>
                toast({
                  title: "Password reset is not available yet",
                  description:
                    "The reset email flow is not built yet. Please contact support if you cannot sign in.",
                  variant: "error",
                })
              }
              className="font-semibold text-burgundy hover:underline"
            >
              Forgot password?
            </button>
          </div>
          <Button
            type="submit"
            disabled={loading || googleLoading}
            className="w-full py-3"
          >
            {loading ? "Signing in..." : "Sign In"}
          </Button>
        </form>
        <div className="my-6 flex items-center gap-4">
          <span className="h-px flex-1 bg-border-warm" />
          <span className="text-xs font-medium text-muted-warm">
            or continue with
          </span>
          <span className="h-px flex-1 bg-border-warm" />
        </div>
        <Button
          variant="outline"
          onClick={handleGoogle}
          disabled={loading || googleLoading}
          className="w-full py-3"
        >
          <span className="font-heading text-lg font-bold">
            <span className="text-[#4285F4]">G</span>
          </span>{" "}
          {googleLoading ? "Redirecting to Google..." : "Continue with Google"}
        </Button>
        {demoMode() && (
          <Link
            href="/dashboard/customer"
            className="mt-4 block text-center text-sm font-semibold text-burgundy hover:underline"
          >
            Preview dashboard in demo mode
          </Link>
        )}
        <p className="mt-6 text-center text-sm text-muted-warm">
          New to CaterPro?{" "}
          <Link
            href="/register"
            className="font-semibold text-burgundy hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
