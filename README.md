# Wellness / recovery / beauty dropshipping store

Next.js 15 + TypeScript + Tailwind + shadcn/ui-style components + Supabase + Paystack,
sourcing products from AliExpress. See `../project-plan.md` for the full business
and architecture rundown, and `../supabase-schema.sql` for the database schema.

## What's already built

- Full page/route structure (see `src/app`) — most non-core pages are
  intentional placeholders marked `TODO`.
- `/products` and `/products/[slug]` — real Supabase-backed product
  listing and detail pages.
- `/category/[category]` — category-filtered listing.
- Paystack webhook handler (`src/app/api/webhooks/paystack`) — verifies
  the signature, marks the order paid, enqueues fulfillment. Does not
  call AliExpress synchronously (by design — webhooks must respond fast).
- Order placement job (`src/app/api/orders/place`) — retries with backoff,
  raises an `admin_alerts` row on exhausted failure. No manual fallback path,
  per the "fully automated" requirement.
- Supabase clients: `lib/supabase/client.ts` (browser), `server.ts` (server
  components, RLS-respecting), `admin.ts` (service role, webhooks/jobs only).
- `lib/aliexpress/client.ts` — intentionally throws until real Dropshipper
  API credentials are wired in. This keeps the retry/alert path honest
  instead of silently "succeeding" against fake data.

## What's still a stub / TODO

- Cart, checkout, track-order, admin pages — page shells exist, logic doesn't yet.
- AliExpress API calls — waiting on Dropshipper API approval.
- A real queue (Upstash QStash or similar) — the webhook currently enqueues
  by calling the `/api/orders/place` route directly via `fetch`, which works
  but doesn't get you true retry/dead-letter semantics on its own.
- A cron job to poll AliExpress order status and notify customers once
  tracking numbers appear.
- Cart state (no cart table/session logic yet — `/api/cart/add` referenced
  in the product page is not yet implemented).
- `lib/supabase/types.ts` is hand-written and intentionally NOT parameterized
  into the Supabase client generics yet (it doesn't model relationships the
  way supabase-js expects, which produces false `never` errors on joined
  queries). Once the Supabase project exists, run:
  ```
  npx supabase gen types typescript --project-id <id> > src/lib/supabase/types.ts
  ```
  then re-add `<Database>` to the `createClient`/`createServerClient`/
  `createBrowserClient` calls in `lib/supabase/*.ts` for full type inference.

## Setup

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in Supabase + Paystack keys
   (AliExpress keys once approved).
3. Run `supabase-schema.sql` (one level up) against your Supabase project.
4. `npm run dev`

## Notes

- Tailwind v4 is CSS-config-based (no `tailwind.config.js`) — design tokens
  live in `src/app/globals.css` under `@theme inline`.
- shadcn/ui components (`Button`, `Card`) were hand-written to match
  shadcn's standard output, since `ui.shadcn.com`'s registry wasn't reachable
  in the environment this was built in. If you have normal internet access,
  `npx shadcn@latest add <component>` will work fine for adding more components
  going forward.
