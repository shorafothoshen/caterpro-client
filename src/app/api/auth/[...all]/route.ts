import { toNextJsHandler } from "better-auth/next-js";
import {
  ensureAuthDatabaseConnection,
  getAuth,
  isMongoConnectionError,
  mongoErrorName,
  resetAuth,
} from "@/lib/auth";

// Auth/session responses must never be cached. Without this, browsers
// and CDNs can answer conditional requests with 304 Not Modified and
// the client keeps a stale (logged-out or invalid) session copy.
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function noStore(response: Response) {
  const headers = new Headers(response.headers);
  // Preserve every Set-Cookie header exactly as BetterAuth sent it.
  const cookies =
    typeof response.headers.getSetCookie === "function"
      ? response.headers.getSetCookie()
      : [];
  if (cookies.length > 0) {
    headers.delete("set-cookie");
    for (const cookie of cookies) headers.append("set-cookie", cookie);
  }
  headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
  headers.set("Pragma", "no-cache");
  headers.set("Expires", "0");
  headers.delete("ETag");
  headers.delete("Last-Modified");
  headers.append("Vary", "Cookie");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function databaseUnavailable() {
  return noStore(
    Response.json(
      {
        message:
          "Auth server is temporarily unavailable. Please try again in a moment.",
        code: "AUTH_DATABASE_UNAVAILABLE",
      },
      { status: 503 }
    )
  );
}

async function runAuth(request: Request) {
  const { GET, POST } = toNextJsHandler(getAuth());
  return request.method === "POST" ? POST(request) : GET(request);
}

const CONNECTION_RESPONSE =
  /MongoTopologyClosedError|MongoServerSelectionError|MongoNetworkError|topology is closed|server selection timed out|connection pool (?:was )?closed/i;

async function isConnectionErrorResponse(response: Response) {
  if (response.status < 500) return false;
  try {
    const text = await response.clone().text();
    return CONNECTION_RESPONSE.test(text);
  } catch {
    return false;
  }
}

async function handler(request: Request) {
  // Clone before BetterAuth consumes the body so a connection
  // failure can be retried once with the exact same request.
  const retryRequest = request.clone();
  const pathname = new URL(request.url).pathname;
  const isCredentialPost =
    request.method === "POST" &&
    /\/(?:sign-in|sign-up)\/email$/.test(pathname);
  const isSignInPost =
    request.method === "POST" && /\/sign-in\/email$/.test(pathname);

  try {
    // /ok and a cookie-only get-session can answer 200 while the
    // Mongo topology is dead. Ping first so sign-in/sign-up either
    // start on a live connection or fail fast with 503.
    if (isCredentialPost) {
      try {
        await ensureAuthDatabaseConnection();
      } catch (error) {
        // ensureAuthDatabaseConnection already reset and retried the
        // ping once. Atlas is unreachable: answer 503 now instead
        // of letting BetterAuth hang on another selection timeout.
        if (isMongoConnectionError(error)) {
          console.error(
            "[auth] Mongo connection error:",
            mongoErrorName(error)
          );
          resetAuth();
          return databaseUnavailable();
        }
        throw error;
      }
    }

    let response = await runAuth(request);

    // BetterAuth usually converts a database failure into a generic
    // 500 instead of throwing. Sign-in is safe to retry once on a
    // fresh client; sign-up only retries when the response itself
    // names a connection failure, so a half-created account is
    // never submitted twice.
    if (
      response.status >= 500 &&
      (isSignInPost || (await isConnectionErrorResponse(response)))
    ) {
      console.error(
        "[auth] Mongo connection error:",
        "BetterAuthDatabaseErrorResponse"
      );
      resetAuth();
      response = await runAuth(retryRequest);
    }

    if (await isConnectionErrorResponse(response)) {
      return databaseUnavailable();
    }
    return noStore(response);
  } catch (error) {
    if (isMongoConnectionError(error)) {
      console.error("[auth] Mongo connection error:", mongoErrorName(error));
      resetAuth();
      try {
        const response = await runAuth(retryRequest);
        if (await isConnectionErrorResponse(response)) {
          return databaseUnavailable();
        }
        return noStore(response);
      } catch (retryError) {
        if (isMongoConnectionError(retryError)) {
          console.error(
            "[auth] Mongo connection error:",
            mongoErrorName(retryError)
          );
          resetAuth();
          return databaseUnavailable();
        }
        const message =
          retryError instanceof Error
            ? retryError.message
            : "Auth is not configured.";
        return noStore(Response.json({ message }, { status: 500 }));
      }
    }
    const message =
      error instanceof Error ? error.message : "Auth is not configured.";
    return noStore(Response.json({ message }, { status: 500 }));
  }
}

export const GET = handler;
export const POST = handler;
