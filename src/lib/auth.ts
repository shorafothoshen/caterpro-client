import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { admin } from "better-auth/plugins";

function createAuth() {
  // Lazy init: importing this file must not crash the build when env
  // vars are missing. A clear error is thrown only when an auth
  // or payment route is actually hit without the env set.
  const uri = process.env.MONGODB_DATABASE_URI ?? process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "MONGODB_DATABASE_URI is not set. Set it in the client .env file with your MongoDB Atlas connection string."
    );
  }
  if (!process.env.BETTER_AUTH_SECRET) {
    throw new Error(
      "BETTER_AUTH_SECRET is not set. Set it in the client .env file as a long random secret."
    );
  }
  const client = new MongoClient(uri);
  const db = client.db("CaterPro");
  return betterAuth({
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: process.env.BETTER_AUTH_URL,
    trustedOrigins: [
      process.env.BETTER_AUTH_URL,
      process.env.NEXT_PUBLIC_APP_URL,
      "http://localhost:3000",
    ].filter((origin): origin is string => Boolean(origin)),
    advanced: {
      cookies: {
        session_data: {
          name: "session_jwt",
          attributes: {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
          },
        },
      },
    },
    session: {
      cookieCache: {
        enabled: true,
        strategy: "jwt",
        maxAge: 5 * 24 * 60 * 60,
      },
    },
    emailAndPassword: {
      enabled: true,
    },
    database: mongodbAdapter(db, {
      client,
    }),
    // Google sign-in is enabled only when both env vars are present.
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? {
          socialProviders: {
            google: {
              clientId: process.env.GOOGLE_CLIENT_ID,
              clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            },
          },
        }
      : {}),
    user: {
      additionalFields: {
        userRole: {
          type: ["customer", "manager"],
          input: false,
          defaultValue: "customer",
        },
        phone: {
          type: "string",
          required: false,
          input: true,
        },
        address: {
          type: "string",
          required: false,
          input: true,
        },
        businessName: {
          type: "string",
          required: false,
          input: true,
        },
        // Manager business description. Named businessDescription so the
        // auth field, profile form and server profile API all match.
        businessDescription: {
          type: "string",
          required: false,
          input: true,
        },
        isActive: {
          type: "boolean",
          required: false,
          input: false,
          defaultValue: true,
        },
      },
    },
    plugins: [
      jwt({
        sessionCookieCache: true,
        jwks: { keyPairConfig: { alg: "RS256" } },
        jwt: {
          issuer: (process.env.BETTER_AUTH_URL ?? "http://localhost:3000").replace(/\/+$/, ""),
          audience: "caterpro-api",
          expirationTime: "15m",
          definePayload: ({ user }) => ({
            sub: user.id,
            email: user.email,
            name: user.name,
            role:
              user.role === "admin" || user.role === "manager"
                ? user.role
                : "customer",
            userRole: user.role === "manager" ? "manager" : "customer",
            isActive: user.isActive !== false,
          }),
        },
      }),
      admin({
        defaultRole: "customer",
        adminRoles: ["admin"],
      }),
    ],
  });
}

export type Auth = ReturnType<typeof createAuth>;

let cachedAuth: Auth | null = null;

// The auth route and payment server import getAuth().
export function getAuth() {
  if (!cachedAuth) cachedAuth = createAuth();
  return cachedAuth;
}
