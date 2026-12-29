import dns from 'node:dns';
dns.setServers(['8.8.8.8', '8.8.4.4']);

import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { admin } from "better-auth/plugins";

function cleanUrl(value: string | undefined) {
  return value?.trim().replace(/\/+$/, "") || undefined;
}

function resolveAppUrl() {
  const candidates = [
    cleanUrl(process.env.BETTER_AUTH_URL),
    cleanUrl(process.env.NEXT_PUBLIC_APP_URL),
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
  ];

  const usable = candidates.find(
    (url) =>
      url &&
      !(
        process.env.NODE_ENV === "production" &&
        /localhost|127\.0\.0\.1/.test(url)
      )
  );
  if (usable) return usable;
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "BETTER_AUTH_URL is not set. Set it in the deployment env to the live site URL."
    );
  }
  return "http://localhost:3000";
}

const globalForMongo = globalThis as typeof globalThis & {
  caterproMongoClient?: MongoClient;
};

function getMongoUri() {
  const uri = process.env.MONGODB_DATABASE_URI ?? process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "MONGODB_DATABASE_URI is not set. Set it in the client .env file with your MongoDB Atlas connection string."
    );
  }
  return uri;
}

function getMongoClient(uri: string) {
  // Reuse one client across hot reloads and warm serverless instances.
  // Creating/closing clients per request can surface as
  // "Topology is closed" after the instance goes idle. The short
  // server-selection timeout makes an unreachable Atlas fail in about
  // 5 seconds instead of hanging the login request.
  if (!globalForMongo.caterproMongoClient) {
    globalForMongo.caterproMongoClient = new MongoClient(uri, {
      maxPoolSize: 10,
      minPoolSize: 0,
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 10000,
      socketTimeoutMS: 20000,
      maxIdleTimeMS: 60000,
      retryReads: true,
      retryWrites: true,
    });
  }
  return globalForMongo.caterproMongoClient;
}

const MONGO_CONNECTION_ERROR_NAMES = new Set([
  "MongoTopologyClosedError",
  "MongoServerSelectionError",
  "MongoNetworkError",
  "MongoNetworkTimeoutError",
  "MongoClientClosedError",
  "MongoPoolClosedError",
  "MongoServerClosedError",
  "MongoNotConnectedError",
]);

const MONGO_CONNECTION_MESSAGE =
  /topology is closed|server selection timed out|connection pool (?:was )?closed|client is closed|connection (?:was )?closed|socket closed|econnreset|etimedout|enotfound|eai_again/i;

export function isMongoConnectionError(error: unknown): boolean {
  const seen = new Set<unknown>();
  let current: unknown = error;
  while (current && typeof current === "object" && !seen.has(current)) {
    seen.add(current);
    const candidate = current as {
      name?: unknown;
      message?: unknown;
      cause?: unknown;
    };
    if (
      typeof candidate.name === "string" &&
      MONGO_CONNECTION_ERROR_NAMES.has(candidate.name)
    ) {
      return true;
    }
    if (
      typeof candidate.message === "string" &&
      MONGO_CONNECTION_MESSAGE.test(candidate.message)
    ) {
      return true;
    }
    current = candidate.cause;
  }
  return false;
}

export function mongoErrorName(error: unknown): string {
  return error instanceof Error && error.name
    ? error.name
    : "UnknownMongoConnectionError";
}

function createAuth() {
  const uri = getMongoUri();
  if (!process.env.BETTER_AUTH_SECRET) {
    throw new Error(
      "BETTER_AUTH_SECRET is not set. Set it in the client .env file as a long random secret."
    );
  }
  const client = getMongoClient(uri);
  const appUrl = resolveAppUrl();
  const db = client.db("CaterPro");
  return betterAuth({
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: appUrl,
    trustedOrigins: Array.from(
      new Set(
        [
          appUrl,
          cleanUrl(process.env.BETTER_AUTH_URL),
          cleanUrl(process.env.NEXT_PUBLIC_APP_URL),
          process.env.VERCEL_URL
            ? `https://${process.env.VERCEL_URL}`
            : undefined,
          "http://localhost:3000",
        ].filter((origin): origin is string => Boolean(origin))
      )
    ),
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
      expiresIn: 60 * 60 * 24 * 7, // 7 days
      updateAge: 60 * 60 * 24, // refresh session once a day
      cookieCache: {
        enabled: true,
        strategy: "jwt",
        maxAge: 5 * 60,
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
          issuer: appUrl,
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

// Drop the cached BetterAuth instance and Mongo client after a
// topology/pool failure. The next getAuth() builds both fresh.
// Closing is fire-and-forget: a dead topology must not hang the
// request that is trying to recover from it.
export function resetAuth() {
  cachedAuth = null;
  const staleClient = globalForMongo.caterproMongoClient;
  globalForMongo.caterproMongoClient = undefined;
  if (staleClient) {
    void staleClient.close().catch(() => undefined);
  }
}

async function pingMongo() {
  const client = getMongoClient(getMongoUri());
  await client.db("CaterPro").command({ ping: 1 });
}

// Credential sign-in/sign-up call this first. A warm serverless
// instance can hold a dead topology while /api/auth/ok and a
// cookie-only get-session still answer 200, so ping the database
// before BetterAuth starts work. On a connection failure, reset
// once and ping a fresh client; if Atlas is truly unreachable the
// caller returns a fast 503 instead of a 20-second hang.
export async function ensureAuthDatabaseConnection(): Promise<void> {
  try {
    await pingMongo();
  } catch (error) {
    if (!isMongoConnectionError(error)) throw error;
    console.error("[auth] Mongo connection error:", mongoErrorName(error));
    resetAuth();
    await pingMongo();
  }
}
