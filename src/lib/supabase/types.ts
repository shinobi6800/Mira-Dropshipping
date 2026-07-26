// Hand-written to match supabase-schema.sql. Once the Supabase project
// exists, regenerate with:
//   npx supabase gen types typescript --project-id <id> > src/lib/supabase/types.ts

export type ProductCategory = "recovery" | "beauty" | "health";

export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "placing_order"
  | "placed"
  | "failed_needs_attention"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface Customer {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  created_at: string;
}

export interface Product {
  id: string;
  supplier: string; // 'aliexpress' for now
  supplier_product_id: string;
  title: string;
  slug: string;
  description: string | null;
  category: ProductCategory;
  images: string[];
  supplier_price: number;
  your_price: number;
  currency: string;
  stock_status: "in_stock" | "out_of_stock" | "unknown";
  active: boolean;
  last_synced_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  supplier_variant_id: string | null;
  variant_name: string;
  price_override: number | null;
  stock: number | null;
  created_at: string;
}

export interface Order {
  id: string;
  customer_id: string;
  status: OrderStatus;
  subtotal: number;
  total: number;
  currency: string;
  payment_provider: string; // 'paystack'
  payment_ref: string | null;
  shipping_address: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  variant_id: string | null;
  quantity: number;
  unit_price: number;
  supplier_snapshot: Record<string, unknown>;
  created_at: string;
}

export interface AeOrder {
  id: string;
  order_id: string;
  ae_order_id: string | null;
  ae_status: string | null;
  tracking_number: string | null;
  tracking_carrier: string | null;
  retry_count: number;
  last_checked_at: string | null;
  shipped_at: string | null;
  delivered_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminAlert {
  id: string;
  order_id: string;
  reason: string;
  resolved: boolean;
  created_at: string;
  resolved_at: string | null;
}

// Minimal Database shape so createClient<Database>() type-checks.
// Expand with Row/Insert/Update per table if you want full Supabase
// query-builder type inference — this is enough to unblock building.
export interface Database {
  public: {
    Tables: {
      customers: { Row: Customer; Insert: Partial<Customer>; Update: Partial<Customer> };
      products: { Row: Product; Insert: Partial<Product>; Update: Partial<Product> };
      product_variants: { Row: ProductVariant; Insert: Partial<ProductVariant>; Update: Partial<ProductVariant> };
      orders: { Row: Order; Insert: Partial<Order>; Update: Partial<Order> };
      order_items: { Row: OrderItem; Insert: Partial<OrderItem>; Update: Partial<OrderItem> };
      ae_orders: { Row: AeOrder; Insert: Partial<AeOrder>; Update: Partial<AeOrder> };
      admin_alerts: { Row: AdminAlert; Insert: Partial<AdminAlert>; Update: Partial<AdminAlert> };
    };
  };
}
