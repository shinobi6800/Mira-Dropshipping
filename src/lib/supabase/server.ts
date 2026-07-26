import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Used in server components / server actions. Still anon-key scoped —
// respects RLS. For privileged writes (orders, customers, admin data),
// use the service-role client in lib/supabase/admin.ts instead.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from a Server Component with no write access —
            // safe to ignore if you have middleware refreshing sessions.
          }
        },
      },
    }
  );
}
