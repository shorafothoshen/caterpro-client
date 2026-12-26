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
  if (!session) return jsonError("Please log in to verify this payment.", 401);

  const body = (await request.json().catch(() => null)) as {
    sessionId?: unknown;
  } | null;
  const sessionId = typeof body?.sessionId === "string" ? body.sessionId : "";
  if (!sessionId) return jsonError("sessionId is required.", 400);

  let stripe;
  try {
    stripe = getStripe();
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Stripe is not configured.",
      500,
    );
  }

  let checkout;
  try {
    checkout = await stripe.checkout.sessions.retrieve(sessionId);
  } catch {
    return jsonError("Could not verify this payment with Stripe.", 502);
  }

  if (checkout.payment_status !== "paid") {
    return jsonError("Stripe has not confirmed this payment as paid.", 400);
  }
  const metadata = checkout.metadata ?? {};
  if (metadata.customerId && metadata.customerId !== session.user.id) {
    return jsonError("This payment does not belong to your account.", 403);
  }
  const bookingId = metadata.bookingId ?? "";
  if (!bookingId) {
    return jsonError("This Stripe session has no booking reference.", 400);
  }
  const amount = (checkout.amount_total ?? 0) / 100;
  const currency = (checkout.currency ?? "bdt").toUpperCase();

  // Save the transaction on the Express backend (it re-verifies everything).
  try {
    const res = await fetch(`${backendBase()}/payments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.token}`,
      },
      body: JSON.stringify({
        bookingId,
        stripeSessionId: checkout.id,
        amount,
        currency,
        status: "paid",
        method: "Stripe",
        managerId: metadata.managerId ?? "",
      }),
      cache: "no-store",
    });
    const json = await res.json().catch(() => null);
    if (res.ok) {
      const data = (json as Record<string, unknown>)?.data ?? json;
      return Response.json({ ok: true, alreadyPaid: false, payment: data });
    }
    const message = backendMessage(
      json,
      "The server could not save this payment.",
    );
    if (res.status === 409 || /already/i.test(message)) {
      return Response.json({ ok: true, alreadyPaid: true });
    }
    return jsonError(message, res.status);
  } catch {
    return jsonError(
      "Payment was taken by Stripe but the booking server could not be reached to save it. Please contact support with your booking id.",
      502,
    );
  }
}
