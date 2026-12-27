import type { Auth } from "@/lib/auth";
import { adminClient, inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
  plugins: [
    adminClient(),
    inferAdditionalFields<Auth>(),
    jwtClient(),
  ],
});

export const { signIn, signUp, signOut, useSession } = authClient;

export async function getToken(): Promise<string | null> {
  const { data, error } = await authClient.token();
  if (error || !data) return null;
  return data.token;
}
