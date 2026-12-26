import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";

async function handler(request: Request) {
  try {
    const { GET, POST } = toNextJsHandler(getAuth());
    return request.method === "POST" ? POST(request) : GET(request);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Auth is not configured.";
    return Response.json({ message }, { status: 500 });
  }
}

export const GET = handler;
export const POST = handler;
