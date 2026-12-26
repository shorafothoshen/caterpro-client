import {
  backendBase,
  backendMessage,
  getStripe,
  jsonError,
  requireSession,
} from "@/lib/payment-server";

export async function POST(request: Request) {
  let session;
  try {
    session = await requireSession(request);
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Auth is not configured.",
      500,
    );
  }
  if (!session) return jsonError("Please log in to pay for this booking.", 401);

  const body = (await request.json().catch(() => null)) as {
    bookingId?: unknown;
  } | null;
  const bookingId = typeof body?.bookingId === "string" ? body.bookingId : "";
  if (!bookingId) return jsonError("bookingId is required.", 400);

  // Fetch the real booking from the Express backend.
  let booking: Record<string, unknown>;
  try {
    const res = await fetch(
      `${backendBase()}/bookings/${encodeURIComponent(bookingId)}`,
      {
        headers: { Authorization: `Bearer ${session.token}` },
        cache: "no-store",
      },
    );
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      return jsonError(
        backendMessage(json, "Could not load this booking from the server."),
        res.status,
      );
    }
    booking = ((json as Record<string, unknown>)?.data ?? json) as Record<
      string,
      unknown
    >;
  } catch {
    return jsonError(
      "Could not reach the booking server. Payment needs the live backend running - demo mode cannot take payment.",
      502,
    );
  }

  const customerId = String(booking.customerId ?? booking.customer_id ?? "");
  if (customerId && customerId !== session.user.id) {
    return jsonError("This booking does not belong to your account.", 403);
  }
  if (booking.status !== "completed") {
    return jsonError(
      "Payment is available only after the catering manager marks the event as Completed.",
      400,
    );
  }
  if (booking.paymentStatus === "paid") {
    return jsonError("This booking is already paid.", 409);
  }
  const amount = Number(booking.totalAmount ?? 0);
  if (!Number.isFinite(amount) || amount <= 0) {
    return jsonError("This booking has no payable amount on the server.", 400);
  }
  const managerId = String(booking.managerId ?? booking.manager_id ?? "");
  const packageName = String(booking.packageName ?? "Catering package");

  let stripe;
  try {
    stripe = getStripe();
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Stripe is not configured.",
      500,
    );
  }

  const origin =
    process.env.BETTER_AUTH_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    new URL(request.url).origin;
  const detailsPath = `/dashboard/customer/bookings/${encodeURIComponent(bookingId)}`;

  try {
    const checkout = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: session.user.email,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "bdt",
            unit_amount: Math.round(amount * 100),
            product_data: {
              name: `CaterPro - ${packageName}`,
              description: `Full payment for completed booking ${bookingId}`,
            },
          },
        },
      ],
      metadata: {
        bookingId,
        customerId: session.user.id,
        managerId,
      },
      success_url: `${origin}${detailsPath}?payment=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}${detailsPath}?payment=cancelled`,
    });
    if (!checkout.url) {
      return jsonError("Stripe did not return a checkout URL.", 502);
    }
    return Response.json({ url: checkout.url });
  } catch (error) {
    return jsonError(
      error instanceof Error
        ? `Stripe checkout failed: ${error.message}`
        : "Stripe checkout failed. Please try again.",
      502,
    );
  }
}
