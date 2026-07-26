import { createHmac, timingSafeEqual } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

// Paystack webhook: verify signature -> mark order paid -> enqueue
// fulfillment job. This handler must respond fast (<10s per Paystack's
// own retry window) so it never calls the AliExpress API directly —
// that happens in the queued job (see app/api/orders/place).

function isValidPaystackSignature(rawBody: string, signature: string | null): boolean {
  if (!signature) return false;

  const expected = createHmac("sha512", process.env.PAYSTACK_SECRET_KEY!)
    .update(rawBody)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const signatureBuf = Buffer.from(signature, "utf8");

  if (expectedBuf.length !== signatureBuf.length) return false;
  return timingSafeEqual(expectedBuf, signatureBuf);
}

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-paystack-signature");

  if (!isValidPaystackSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const event = JSON.parse(rawBody);

  if (event.event !== "charge.success") {
    // Acknowledge and ignore events we don't act on (still return 200
    // so Paystack doesn't keep retrying a delivery we're intentionally skipping).
    return NextResponse.json({ received: true });
  }

  const paymentRef: string = event.data.reference;
  const supabase = createAdminClient();

  const { data: order, error: fetchError } = await supabase
    .from("orders")
    .select("id, status")
    .eq("payment_ref", paymentRef)
    .single();

  if (fetchError || !order) {
    console.error("Paystack webhook: no matching order for reference", paymentRef, fetchError);
    // Still 200 — this is either a race condition (order row not yet
    // committed) or a data problem to investigate, not something
    // Paystack retrying will fix.
    return NextResponse.json({ received: true });
  }

  if (order.status !== "pending_payment") {
    // Already processed (webhook retried, or double-fired) — no-op.
    return NextResponse.json({ received: true });
  }

  const { error: updateError } = await supabase
    .from("orders")
    .update({ status: "paid" })
    .eq("id", order.id);

  if (updateError) {
    console.error("Failed to mark order paid", order.id, updateError);
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }

  // Enqueue fulfillment rather than calling AliExpress inline.
  // Swap this for your actual queue (Upstash QStash, etc.) —
  // this fetch-to-self is a placeholder that hits the route directly.
  await fetch(new URL("/api/orders/place", req.url), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderId: order.id }),
  }).catch((err) => {
    // Even if enqueueing fails, don't fail the webhook response —
    // log it and let the retry/alerting logic in the cron sweep
    // (a periodic "find paid orders stuck in paid" job) catch it.
    console.error("Failed to enqueue fulfillment job", order.id, err);
  });

  return NextResponse.json({ received: true });
}
