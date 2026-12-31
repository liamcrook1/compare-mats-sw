import "server-only";
import { discountFor, lessDiscount, type Discount } from "./discount";
import { adminClient } from "./supabase/admin";
import type { Line, Quote } from "./types";

export type Found = { query_no: number; ref: string; name: string; unit: string; category: string; price: number; url: string; ean: string | null; in_stock: boolean | null };
export type Merchant = { merchant: string; items: number; seen_at: string };
export type SavedList = { id: string; merchant: string; valid_until: string | null; created_at: string; items: number };
export type Source = { type: "web"; merchant: string } | { type: "list"; id: string };

export async function find(queries: string[], where: { merchant?: string; list?: string }, limit: number): Promise<Found[]> {
  const out: Found[] = [];
  const size = Math.max(1, Math.floor(1000 / limit)); // Supabase returns at most 1000 rows at a time
  for (let i = 0; i < queries.length; i += size) {
    const { data, error } = await adminClient().rpc("find_prices", { p_queries: queries.slice(i, i + size), p_merchant: where.merchant ?? null, p_list: where.list ?? null, p_limit: limit });
    if (error) throw error;
    out.push(...(data as Found[]).map((d) => ({ ...d, price: Number(d.price), query_no: d.query_no + i })));
  }
  return out;
}
export async function websiteMerchants(): Promise<Merchant[]> {
  const { data, error } = await adminClient().rpc("website_merchants");
  if (error) throw error;
  return data;
}
export async function categories(): Promise<{ merchant: string; category: string }[]> {
  const { data, error } = await adminClient().rpc("merchant_categories");
  if (error) throw error;
  return data;
}
export async function myLists(userId: string): Promise<SavedList[]> {
  const { data, error } = await adminClient().from("price_lists").select("id, merchant, valid_until, created_at, price_items(count)").eq("user_id", userId).order("created_at", { ascending: false });
  if (error) throw error;
  return data.map(({ price_items, ...l }) => ({ ...l, items: (price_items as unknown as { count: number }[])[0]?.count ?? 0 }));
}
export async function myDiscounts(userId: string): Promise<Discount[]> {
  const { data, error } = await adminClient().from("discounts").select("merchant, category, percent").eq("user_id", userId).order("merchant").order("category");
  if (error) throw error;
  return data.map((d) => ({ ...d, percent: Number(d.percent) }));
}

/** Builds a "quote" from saved prices, holding the closest few items for each line on the list. */
export async function quoteFrom(source: Source, id: string, need: Line[], perLine: number, userId: string): Promise<Quote | null> {
  let supplier: string, found: Found[], discounts: Discount[] = [];
  const words = need.map((l) => l.description);
  if (source.type === "list") {
    const list = (await myLists(userId)).find((l) => l.id === source.id); // also proves it is theirs
    if (!list) return null;
    supplier = `${list.merchant} (your trade prices)`;
    found = await find(words, { list: list.id }, perLine);
  } else {
    found = await find(words, { merchant: source.merchant }, perLine);
    discounts = (await myDiscounts(userId)).filter((d) => d.merchant === source.merchant);
    supplier = `${source.merchant} (website${discounts.length ? ", less your discount" : ""})`;
  }
  const lines = [...new Map(found.map((f) => [f.ref, f])).values()].map((f, i): Line => ({
    id: `s${i + 1}`, description: f.name.slice(0, 400), qty: null, unit: f.unit,
    unitPrice: source.type === "web" ? lessDiscount(f.price, discountFor(discounts, source.merchant, f.category)) : f.price, lineTotal: null,
  }));
  return { id, supplier, vat: "ex", delivery: null, printedTotal: null, lines };
}
