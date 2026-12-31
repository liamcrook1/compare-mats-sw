export type Cols = { name: number; price: number; unit: number; code: number };
export type Item = { code: string; name: string; unit: string; price: number };
const text = (v: unknown) => (v === null || v === undefined ? "" : String(v).trim());
/** null when a cell is not a plain price. "1,234.50" and "£4.20" are fine. */
export function toPrice(v: unknown): number | null {
  if (typeof v === "number") return v > 0 ? v : null;
  const t = text(v).replace(/[£,\s]/g, "");
  return /^\d*\.?\d+$/.test(t) && Number(t) > 0 ? Number(t) : null;
}
const HINTS: Record<keyof Cols, RegExp[]> = {
  price: [/^(net|trade|your|nett).*price/i, /net|trade/i, /price|cost|£/i],
  name: [/desc/i, /product.*name|item.*name/i, /^(product|item|material)s?$/i, /name/i],
  unit: [/^(unit|uom|per|sold by|price per|unit of measure)$/i, /uom|per$/i],
  code: [/^(code|sku|item no|part no)/i, /code|sku/i],
};
/** Finds the heading row, which is often below a logo or address, and guesses the columns. */
export function guess(rows: unknown[][]): { header: number; cols: Cols } {
  let header = -1, cols: Cols = { name: -1, price: -1, unit: -1, code: -1 };
  for (let r = 0; r < Math.min(rows.length, 30); r++) {
    const c: Cols = { name: -1, price: -1, unit: -1, code: -1 };
    const taken = new Set<number>();
    for (const k of ["price", "name", "unit", "code"] as const)
      for (const h of HINTS[k]) { const i = rows[r].findIndex((v, j) => !taken.has(j) && toPrice(v) === null && h.test(text(v))); if (i >= 0) { c[k] = i; taken.add(i); break; } }
    if (c.name >= 0 && c.price >= 0) { header = r; cols = c; break; }
  }
  return { header, cols };
}
export function toItems(rows: unknown[][], header: number, c: Cols): { items: Item[]; skipped: number } {
  const items: Item[] = []; let skipped = 0;
  if (c.name < 0 || c.price < 0) return { items, skipped };
  for (const r of rows.slice(header + 1)) {
    if (!r.some((v) => text(v))) continue;
    const name = text(r[c.name]).slice(0, 300); let price = toPrice(r[c.price]);
    if (!name || price === null) { skipped++; continue; }
    let unit = c.unit >= 0 ? text(r[c.unit]) : "";
    // "per 1000" and "/100" are prices for that many, so bring them down to one.
    const many = unit.match(/^(?:per|\/)?\s*(1,?000|100|10)\s*(?:no\.?|nr|each|ea)?$/i) ?? (/^(?:per\s*)?(?:thousand|m\s*bricks)$/i.test(unit) ? ["", "1000"] : null);
    if (many) { price = Math.round((price / Number(many[1].replace(",", ""))) * 1e6) / 1e6; unit = "each"; }
    unit = unit.replace(/^per\s+/i, "").slice(0, 40) || "each";
    items.push({ code: c.code >= 0 ? text(r[c.code]).slice(0, 60) : "", name, unit, price });
  }
  return { items, skipped };
}
