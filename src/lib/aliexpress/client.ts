import type { OrderItem } from "@/lib/supabase/types";

interface PlaceOrderInput {
  items: OrderItem[];
  shippingAddress: Record<string, unknown>;
}

interface PlaceOrderResult {
  aeOrderId: string;
  status: string;
}

// STUB — swap for the real AliExpress Open Platform Dropshipper API
// call once app credentials are approved. Expected real shape:
//   POST https://api-sg.aliexpress.com/sync (or the DS-specific endpoint)
//   with product_id, sku/variant, quantity, and the customer's
//   shipping address, signed per AliExpress's signing scheme.
//
// Until then, this throws so the retry/alerting path in
// app/api/orders/place gets exercised honestly instead of silently
// "succeeding" on fake data.
export async function placeAliExpressOrder(
  _input: PlaceOrderInput
): Promise<PlaceOrderResult> {
  throw new Error(
    "AliExpress API not yet configured — waiting on Dropshipper API approval. " +
      "Implement the real call here once ALIEXPRESS_APP_KEY / ALIEXPRESS_APP_SECRET are set."
  );
}

// Placeholder for the status-polling cron job (app/api/orders/status
// or a scheduled function) — same idea, fill in once approved.
export async function getAliExpressOrderStatus(_aeOrderId: string) {
  throw new Error("AliExpress API not yet configured.");
}
