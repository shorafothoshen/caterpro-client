"use server";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";

// Same pattern as the HireLoop client lib/core/server.ts, with one
// CaterPro difference: the Express backend verifies a BetterAuth JWT
// (JWKS), so getToken returns the JWT, not the session token.

export const getSession = cache(async () => {
  try {
    const session = await getAuth().api.getSession({
      headers: await headers(),
    });
    return session;
  } catch {
    // Auth env missing or session invalid - treat as no session.
    return null;
  }
});

export const getToken = async () => {
  const session = await getSession();
  if (!session) {
    redirect("/unauthorized");
  }
  const tokenResult = await getAuth().api.getToken({
    headers: await headers(),
  });
  if (!tokenResult?.token) {
    redirect("/unauthorized");
  }
  return tokenResult.token;
};

export const authFetch = async (api: string) => {
  const token = await getToken();
  const res = await fetch(api, {
    cache: "no-store",
    headers: {
      authorization: `Bearer ${token}`,
    },
  });
  if (res.status === 401 || res.status === 403) {
    redirect("/unauthorized");
  }
  return res;
};

export const protectedMutation = async (api: string, method: string, data?: unknown) => {
  const token = await getToken();
  const res = await fetch(api, {
    method: method,
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: data ? JSON.stringify(data) : null,
  });
  if (res.status === 401 || res.status === 403) {
    redirect("/unauthorized");
  }
  return res;
};

export const requireRole = async (role: string) => {
  const session = await getSession();
  const raw = (session?.user ?? {}) as Record<string, unknown>;
  const userRole =
    typeof raw.role === "string" && raw.role !== "user"
      ? raw.role
      : typeof raw.userRole === "string"
        ? raw.userRole
        : "customer";
  if (!session || userRole !== role) {
    redirect("/unauthorized");
  }
  return session;
};
