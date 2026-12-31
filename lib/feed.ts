import "server-only";
import { Readable } from "node:stream";
import { createGunzip } from "node:zlib";
import Papa from "papaparse";
import { VAT_RATE } from "./compare";
import { adminClient } from "./supabase/admin";
import { toProduct, type Feed, type Product } from "./feed-row";

/** PRICE_FEEDS holds one feed per line: Merchant name | inc or ex VAT | https address */
export function feeds(): Feed[] {
  return (process.env.PRICE_FEEDS ?? "").split("\n").map((l) => l.split("|").map((s) => s.trim())).flatMap(([merchant, vat, ...url]) => {
    const u = url.join("|");
    return merchant && (vat === "inc" || vat === "ex") && u.startsWith("https://") ? [{ merchant: merchant.slice(0, 60), vat, url: u } as Feed] : [];
  });
}

/** Reads one merchant's official feed and replaces their stored prices with it. */
export async function importFeed(feed: Feed): Promise<{ merchant: string; saved: number; skipped: number }> {
  const db = adminClient();
  const seen = new Date().toISOString();
  const res = await fetch(feed.url, { signal: AbortSignal.timeout(240_000), cache: "no-store" });
  if (!res.ok || !res.body) throw new Error(`feed answered ${res.status}`);
  const reader = Readable.fromWeb(res.body as never);
  const first = await new Promise<Buffer>((ok, no) => { reader.once("data", (c) => { reader.pause(); ok(Buffer.from(c)); }); reader.once("end", () => ok(Buffer.alloc(0))); reader.once("error", no); });
  if (!first.length) throw new Error("feed was empty");
  reader.unshift(first);
  const gz = first[0] === 0x1f && first[1] === 0x8b;
  const parser = Papa.parse(Papa.NODE_STREAM_INPUT, { header: true, skipEmptyLines: true });
  const input = gz ? reader.pipe(createGunzip()) : reader;
  reader.on("error", (e) => parser.destroy(e)); input.on("error", (e) => parser.destroy(e));
  input.pipe(parser);

  let saved = 0, skipped = 0;
  let batch = new Map<string, Product>();
  const flush = async () => {
    if (!batch.size) return;
    const { error } = await db.from("products").upsert([...batch.values()].map((p) => ({ ...p, seen_at: seen })));
    if (error) throw new Error(error.message);
    saved += batch.size; batch = new Map();
  };
  for await (const row of parser as AsyncIterable<Record<string, string>>) {
    const p = toProduct(row, feed, VAT_RATE);
    if (!p) { skipped++; continue; }
    batch.set(p.sku, p);
    if (batch.size === 1000) await flush();
  }
  await flush();
  if (!saved) throw new Error("no usable prices in the feed");
  // Clear discontinued items, unless the feed looks cut short.
  const { count } = await db.from("products").select("sku", { count: "exact", head: true }).eq("merchant", feed.merchant).lt("seen_at", seen);
  if ((count ?? 0) <= saved) {
    const { error } = await db.from("products").delete().eq("merchant", feed.merchant).lt("seen_at", seen);
    if (error) throw new Error(error.message);
  }
  return { merchant: feed.merchant, saved, skipped };
}
