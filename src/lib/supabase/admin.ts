import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// SERVICE ROLE CLIENT — bypasses Row Level Security entirely.
//
// Only import this in:
//   - app/api/webhooks/**            (payment webhooks)
//   - app/api/orders/**              (order placement / status jobs)
//   - server-only admin dashboard data fetching
//
// Never import this in a client component, and never expose
// SUPABASE_SERVICE_ROLE_KEY to the browser (no NEXT_PUBLIC_ prefix).
// NOTE: not parameterized with <Database> yet — the hand-written types in
// lib/supabase/types.ts don't model table relationships the way supabase-js
// expects, which produces false "never" errors on joined queries/writes.
// Once you run `supabase gen types typescript` against the real project,
// re-add createSupabaseClient<Database>(...) here for full query type-safety.
export function createAdminClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
