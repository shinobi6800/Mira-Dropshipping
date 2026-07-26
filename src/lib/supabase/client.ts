import { createBrowserClient } from "@supabase/ssr";

// Used in client components. Only ever touches public, anon-key-scoped
// data (e.g. reading active products) — RLS enforces the boundary.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
