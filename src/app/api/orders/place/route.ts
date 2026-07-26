import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { placeAliExpressOrder } from "@/lib/aliexpress/client";
import type { Order, OrderItem, Customer } from "@/lib/supabase/types";

const MAX_RETRIES = 3;

// The hand-written Database type in lib/supabase/types.ts is intentionally
// minimal and doesn't model join relationships, so joined selects below
// fall back to `never`. Swap this cast for real inference once you run
// `supabase gen types typescript` against the actual project.
type OrderWithRelations = Order & { order_items: OrderItem[]; customers: Customer };

// Fulfillment job: takes a paid order, places the matching AliExpress
// order(s), and records the result. On repeated failure this raises
// an admin_alerts row rather than falling back to any manual process —
// per the "fully automated, no manual steps" requirement.
export async function POST(req: NextRequest) {
  const { orderId } = await req.json();
  const supabase = createAdminClient();

  const { data: rawOrder, error: orderError } = await supabase
    .from("orders")
    .select("*, order_items(*), customers(*)")
    .eq("id", orderId)
    .single();

  if (orderError || !rawOrder) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const order = rawOrder as unknown as OrderWithRelations;

  if (order.status !== "paid") {
    // Already placed, already failed+alerted, or not paid yet — no-op.
    return NextResponse.json({ skipped: true, status: order.status });
  }

  await supabase.from("orders").update({ status: "placing_order" }).eq("id", orderId);

  let lastError: unknown = null;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const result = await placeAliExpressOrder({
        items: order.order_items,
        shippingAddress: order.shipping_address,
      });

      await supabase.from("ae_orders").insert({
        order_id: orderId,
        ae_order_id: result.aeOrderId,
        ae_status: result.status,
        retry_count: attempt - 1,
      });

      await supabase.from("orders").update({ status: "placed" }).eq("id", orderId);

      return NextResponse.json({ success: true, aeOrderId: result.aeOrderId });
    } catch (err) {
      lastError = err;
      console.error(`AliExpress order placement attempt ${attempt} failed`, orderId, err);

      if (attempt < MAX_RETRIES) {
        // Exponential backoff: 2s, 4s, ... — fine for a queued job,
        // do NOT do this kind of sleep inside a synchronous webhook handler.
        await new Promise((resolve) => setTimeout(resolve, 2000 * attempt));
      }
    }
  }

  // Exhausted retries — flag for the owner, do not attempt any manual
  // placement path automatically.
  await supabase.from("orders").update({ status: "failed_needs_attention" }).eq("id", orderId);

  await supabase.from("admin_alerts").insert({
    order_id: orderId,
    reason: `AliExpress order placement failed after ${MAX_RETRIES} attempts: ${
      lastError instanceof Error ? lastError.message : String(lastError)
    }`,
  });

  // TODO: also fire an actual notification here (email/Slack) —
  // an admin_alerts row alone is silent until someone checks the dashboard.

  return NextResponse.json(
    { success: false, error: "Order placement failed, flagged for review" },
    { status: 500 }
  );
}
