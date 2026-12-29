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

function getMongoClient(uri: string) {
  if (!globalForMongo.caterproMongoClient) {
    globalForMongo.caterproMongoClient = new MongoClient(uri, {
      maxPoolSize: 10,
      minPoolSize: 0,
      serverSelectionTimeoutMS: 10000,
      retryWrites: true,
    });
  }
  return globalForMongo.caterproMongoClient;
}

function createAuth() {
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
