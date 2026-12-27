import Stripe from "stripe";
import { getAuth } from "@/lib/auth";

/**
 * Server-only Stripe instance and helpers for the payment routes.
 * STRIPE_SECRET_KEY is read here and never reaches the browser.
 * The Express backend base is /api (MentorLagbe pattern, no /api/v1).
 */

export function backendBase(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/$/, "");
}

export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error(
      "STRIPE_SECRET_KEY is not set. Copy .env.example to .env.local and add your Stripe test secret key."
    );
  }
  return new Stripe(key);
}

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

/** Session user + a fresh JWT to forward to the Express backend. */
export async function requireSession(
  request: Request
): Promise<{ user: SessionUser; token: string } | null> {
  const auth = getAuth();
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) return null;
  const tokenResult = await auth.api.getToken({ headers: request.headers });
  const token = tokenResult?.token;
  if (!token) return null;
  const raw = session.user as Record<string, unknown>;
  return {
    user: {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      role: typeof raw.role === "string" ? raw.role : "customer",
    },
    token,
  };
}

export function jsonError(message: string, status: number): Response {
  return Response.json({ message }, { status });
}

export function backendMessage(json: unknown, fallback: string): string {
  const body = (json ?? {}) as Record<string, unknown>;
  if (typeof body.message === "string" && body.message) return body.message;
  if (typeof body.error === "string" && body.error) return body.error;
  return fallback;
}
