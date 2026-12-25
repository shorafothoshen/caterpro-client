import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { MongoClient, type Db } from "mongodb";

/**
 * BetterAuth lives in this Next.js client app (MentorLagbe pattern).
 * The Express backend never runs auth - it only verifies the JWT this
 * app issues, using the JWKS endpoint at /api/auth/jwks.
 *
 * Init is lazy: importing this file never connects to MongoDB and never
 * crashes the build when env vars are missing (demo mode preview).
 * A clear error is thrown only when an auth/payment route is actually
 * hit without MONGODB_URI / BETTER_AUTH_SECRET set in .env.local.
 */

let cachedDb: Db | null = null;
let cachedAuth: ReturnType<typeof createAuth> | null = null;

function getDb(): Db {
  if (cachedDb) return cachedDb;
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "MONGODB_URI is not set. Copy .env.example to .env.local and fill in your MongoDB Atlas connection string."
    );
  }
  const client = new MongoClient(uri);
  cachedDb = client.db(process.env.DB_NAME ?? "caterpro");
  return cachedDb;
}

function createAuth() {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) {
    throw new Error(
      "BETTER_AUTH_SECRET is not set. Copy .env.example to .env.local and set a long random secret."
    );
  }
  const googleId = process.env.GOOGLE_CLIENT_ID;
  const googleSecret = process.env.GOOGLE_CLIENT_SECRET;
  const appUrl = process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_APP_URL;

  return betterAuth({
    database: mongodbAdapter(getDb()),
    secret,
    baseURL: appUrl,
    trustedOrigins: [appUrl, "http://localhost:3000"].filter(
      (origin): origin is string => Boolean(origin)
    ),
    emailAndPassword: { enabled: true },
    // Google is enabled only when both env vars are present.
    ...(googleId && googleSecret
      ? {
          socialProviders: {
            google: { clientId: googleId, clientSecret: googleSecret },
          },
        }
      : {}),
    user: {
      additionalFields: {
        // New users are always customers. Nobody can pick their own role
        // at register time - an admin promotes manager/admin later.
        role: {
          type: ["customer", "manager", "admin"],
          defaultValue: "customer",
          input: false,
        },
        phone: { type: "string", required: false },
        businessName: { type: "string", required: false, input: false },
        businessDescription: { type: "string", required: false, input: false },
        address: { type: "string", required: false, input: false },
        isActive: { type: "boolean", defaultValue: true, input: false },
      },
    },
    plugins: [
      jwt({
        jwt: {
          // The Express backend reads the role claim for verifyRole checks.
          definePayload: ({ user }) => ({
            id: user.id,
            role: (user as Record<string, unknown>).role ?? "customer",
            email: user.email,
            name: user.name,
          }),
        },
      }),
    ],
  });
}

export function getAuth() {
  if (!cachedAuth) cachedAuth = createAuth();
  return cachedAuth;
}
