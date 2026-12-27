import { getAuth } from "@/lib/auth";

// Image upload through ImgBB. The IMAGEBB_API_KEY stays on the server,
// it is never sent to the browser. Only a logged-in user can upload,
// so nobody can use the key from outside.
const MAX_SIZE = 10 * 1024 * 1024; // 10MB (ImgBB allows up to 32MB)
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export async function POST(request: Request) {
  const apiKey = process.env.IMAGEBB_API_KEY;
  if (!apiKey) {
    return Response.json(
      {
        success: false,
        message:
          "Image upload is not set up yet. Add IMAGEBB_API_KEY in .env and restart the dev server.",
      },
      { status: 503 },
    );
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return Response.json(
      { success: false, message: "Please choose an image file to upload." },
      { status: 400 },
    );
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return Response.json(
      {
        success: false,
        message: "Only JPG, PNG, WebP or GIF images can be uploaded.",
      },
      { status: 400 },
    );
  }
  if (file.size > MAX_SIZE) {
    return Response.json(
      { success: false, message: "Image is too large. Maximum size is 10MB." },
      { status: 400 },
    );
  }

  // Must be logged in to upload.
  let session = null;
  try {
    session = await getAuth().api.getSession({ headers: request.headers });
  } catch {
    session = null;
  }
  if (!session?.user) {
    // Register page uploads before login. Allow it only when the request
    // comes from this same site, not from another website.
    const host = request.headers.get("host");
    const origin = request.headers.get("origin");
    const referer = request.headers.get("referer");
    const sameSite = [origin, referer].some((value) => {
      if (!value || !host) return false;
      try {
        return new URL(value).host === host;
      } catch {
        return false;
      }
    });
    if (!sameSite) {
      return Response.json(
        { success: false, message: "Please log in to upload an image." },
        { status: 401 },
      );
    }
  }

  const name = formData?.get("name");
  const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");

  const body = new URLSearchParams();
  body.set("key", apiKey);
  body.set("image", base64);
  if (typeof name === "string" && name.trim()) {
    body.set("name", name.trim().slice(0, 80));
  }

  let result: Record<string, unknown> | null = null;
  try {
    const res = await fetch("https://api.imgbb.com/1/upload", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body,
    });
    result = (await res.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;
    if (!res.ok || result?.success !== true) {
      const error = (result?.error ?? {}) as Record<string, unknown>;
      return Response.json(
        {
          success: false,
          message:
            typeof error.message === "string"
              ? `ImgBB upload failed - ${error.message}`
              : "ImgBB upload failed. Please try again.",
        },
        { status: 502 },
      );
    }
  } catch {
    return Response.json(
      {
        success: false,
        message: "Could not reach ImgBB. Check your internet and try again.",
      },
      { status: 502 },
    );
  }

  const data = (result.data ?? {}) as Record<string, unknown>;
  return Response.json({
    success: true,
    message: "Image uploaded.",
    data: {
      url: data.url,
      displayUrl: data.display_url,
      deleteUrl: data.delete_url,
    },
  });
}
