import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";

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

async function handler(request: Request) {
  try {
    const { GET, POST } = toNextJsHandler(getAuth());
    const response =
      request.method === "POST" ? await POST(request) : await GET(request);
    return noStore(response);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Auth is not configured.";
    return noStore(Response.json({ message }, { status: 500 }));
  }
}

export const GET = handler;
export const POST = handler;
