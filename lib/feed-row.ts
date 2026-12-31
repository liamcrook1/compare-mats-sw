export type Feed = { merchant: string; vat: "inc" | "ex"; url: string };
export type Product = { merchant: string; sku: string; name: string; category: string; ean: string | null; price_ex_vat: number; url: string; in_stock: boolean | null };

const pick = (r: Record<string, string>, ...keys: string[]) => { for (const k of keys) if (r[k]?.trim()) return r[k].trim(); return ""; };

/** null when the feed does not say, so the site never guesses at stock. */
export function toStock(r: Record<string, string>): boolean | null {
  const t = pick(r, "in_stock", "availability", "stock_status").toLowerCase().replace(/[_\s-]+/g, " ");
  if (["1", "yes", "y", "true", "in stock"].includes(t)) return true;
  if (["0", "no", "n", "false", "out of stock", "preorder", "pre order", "backorder"].includes(t)) return false;
  const n = pick(r, "stock_quantity");
  return /^\d+$/.test(n) ? Number(n) > 0 : null;
}

/** Accepts Awin's column names and the common Google Shopping ones. */
export function toProduct(r: Record<string, string>, feed: Feed, vatRate: number): Product | null {
  const priceText = pick(r, "search_price", "price", "store_price");
  const currency = pick(r, "currency") || priceText.replace(/[\d.,\s]/g, "") || "GBP";
  const price = Number(priceText.replace(/[^\d.]/g, ""));
  const sku = pick(r, "merchant_product_id", "id", "product_id", "aw_product_id");
  const name = pick(r, "product_name", "title", "name");
  const url = pick(r, "aw_deep_link", "link", "deep_link");
  if (!sku || !name || !url.startsWith("https://") || !(price > 0) || !["GBP", "£"].includes(currency)) return null;
  const ean = pick(r, "ean", "gtin", "product_GTIN").replace(/\D/g, "");
  return {
    merchant: feed.merchant, sku: sku.slice(0, 100), name: name.replace(/\s+/g, " ").slice(0, 300),
    category: pick(r, "merchant_category", "product_type", "category_name").slice(0, 120),
    ean: /^\d{8,14}$/.test(ean) ? ean.padStart(14, "0") : null,
    price_ex_vat: Math.round((feed.vat === "inc" ? price / (1 + vatRate) : price) * 1e4) / 1e4, url: url.slice(0, 2000), in_stock: toStock(r),
  };
}
