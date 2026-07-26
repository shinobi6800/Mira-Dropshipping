import { createClient } from "@/lib/supabase/server";
import type { Product, ProductCategory } from "@/lib/supabase/types";

export async function getActiveProducts(category?: ProductCategory): Promise<Product[]> {
  const supabase = await createClient();
  let query = supabase.from("products").select("*").eq("active", true);

  if (category) {
    query = query.eq("category", category);
  }

  const { data, error } = await query.order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch products", error);
    return [];
  }

  return data ?? [];
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .eq("active", true)
    .single();

  if (error) {
    console.error("Failed to fetch product", slug, error);
    return null;
  }

  return data;
}
