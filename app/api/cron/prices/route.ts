import { hasAccounts } from "@/lib/env";
import { feeds, importFeed } from "@/lib/feed";
export const maxDuration = 300;

/** Runs every night (see vercel.json). One merchant failing does not stop the rest. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Not allowed", { status: 401 });
  if (!hasAccounts()) return new Response("Database is not set up", { status: 503 });
  const results = [];
  let failed = false;
  for (const f of feeds()) {
    try { results.push(await importFeed(f)); }
    catch (e) { failed = true; console.error("price feed failed", f.merchant, e); results.push({ merchant: f.merchant, error: e instanceof Error ? e.message : "failed" }); }
  }
  return Response.json({ results }, { status: failed ? 500 : 200 });
}
