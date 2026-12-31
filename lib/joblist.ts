import { VAT_RATE } from "./compare";
import { suits, typical as concreteCost } from "./concrete";
import { guide, guidesFor, type Guide } from "./guide";
import type { Client } from "./clientquote";
import type { ComparisonData, Quote } from "./types";

export type Item = { id: string; name: string; qty: number | null; unit: string; /** Set when we know exactly which guide price applies. */ g?: string };
export type Shop = { id: string; name: string; vat: "ex" | "inc"; delivery: number | null; prices: Record<string, number | null> };
export type Job = { id: string; title: string; items: Item[]; shops: Shop[]; client?: Client };
export const LIMIT = { items: 60, shops: 5, jobs: 20 };
export const newId = () => Math.random().toString(36).slice(2, 10);
export const newJob = (title = ""): Job => ({ id: newId(), title, items: [], shops: [] });
export const newShop = (): Shop => ({ id: newId(), name: "", vat: "ex", delivery: null, prices: {} });

const units: [RegExp, string][] = [
  [/^bulk\s+bags?\b/i, "bulk bag"], [/^(?:tonne|dumpy|ton)\s+bags?\b/i, "bulk bag"], [/^bags?\b/i, "bag"], [/^sheets?\b/i, "sheet"], [/^boards?\b/i, "board"], [/^lengths?\b/i, "length"], [/^rolls?\b/i, "roll"],
  [/^packs?\b/i, "pack"], [/^box(?:es)?\b/i, "box"], [/^tubs?\b/i, "tub"], [/^pallets?\b/i, "pallet"], [/^tonnes?\b/i, "tonne"], [/^lit(?:re|er)s?\b/i, "litre"],
  [/^(?:m2|m²|sqm|sq\s?m)(?![a-z0-9])/i, "m²"], [/^(?:m3|m³|cubic\s+met(?:re|er)s?)(?![a-z0-9])/i, "m³"], [/^(?:met(?:re|er)s?|m)(?![a-z0-9])/i, "metre"],
];
function takeUnit(t: string): [string, string] {
  for (const [re, u] of units) if (re.test(t)) return [u, t.replace(re, "").replace(/^\s*(?:of|-|,)\s+/i, "").trim()];
  return ["", t.trim()];
}
/** Reads "500 red facing bricks", "3 bulk bags of sharp sand", "plasterboard x 24" or "Cement, 10 bags". */
export function parseLine(raw: string): Omit<Item, "id"> | null {
  const t = raw.replace(/^[\s•*\-–]+(?=\S)/, "").replace(/\s+/g, " ").trim().slice(0, 200);
  if (!/[a-z]/i.test(t)) return null;
  const n = (s: string) => Number(s.replace(/,/g, ""));
  let m = t.match(/^(\d[\d,]*(?:\.\d+)?) ?(?:[x×]|no\.?|nr\.?)? ?(?=[a-z\d²³])(.+)$/i);
  // "2400 x 1200 plasterboard" and "100mm blocks" start with a size, not a quantity.
  const size = m && (/^\d[\d,.]* ?(?:mm|cm|kg|ml|l|g|w|v|amp|inch|in)\b/i.test(t) || (/^\d+ ?[x×] ?\d{2,4}\b(?! ?mm)/i.test(t) && n(m[1]) >= 38));
  if (m && !size && n(m[1]) > 0) { const [unit, name] = takeUnit(m[2]); if (/[a-z]/i.test(name)) return { name, qty: n(m[1]), unit }; if (unit) return { name: unit, qty: n(m[1]), unit: "" }; }
  m = t.match(/^(.*[a-z)][^\d]*?|.*\d(?:mm|kg|m|l)?)(?: [x×] |[,:] ?| - )(\d[\d,]*(?:\.\d+)?) ?([a-z²³ 23]*)$/i);
  if (m && n(m[2]) > 0) { const [unit, rest] = takeUnit(m[3].trim()); if (!rest) return { name: m[1].trim().replace(/[,:]$/, ""), qty: n(m[2]), unit }; }
  return { name: t, qty: null, unit: "" };
}
export const parseList = (text: string): Item[] => text.split(/\r?\n|;/).map(parseLine).filter((x) => x !== null).map((x) => ({ ...x, id: newId() }));

/** The typical price for an item, only when it is sold by the same unit. */
export function typicalFor(i: Item): Guide | null {
  const same = (a: string) => (a === "board" ? "sheet" : a), u = same(i.unit.trim().toLowerCase().replace(/s$/, ""));
  // Something counted, such as a sheet or a bag, can be listed without a unit. A length or an area cannot.
  const fits = (g: Guide) => { const want = same(g.unit); return u === want || (["", "each", "no", "nr"].includes(u) && !["m²", "metre"].includes(want)); };
  const known = i.g ? guide(i.g) : null;
  return known ? (fits(known) ? known : null) : guidesFor(i.name).find(fits) ?? null;
}
/** What an item typically costs in all. Concrete by the m³ uses the ready-mix figures, or mixing your own for a small amount. */
export function typicalCost(i: Item): { low: number; high: number } | null {
  if (!i.qty) return null;
  if (["m³", "m3"].includes(i.unit.trim().toLowerCase()) && /\bconcrete\b/i.test(i.name)) {
    const c = concreteCost(i.qty < 1 ? "own" : suits(i.qty), i.qty, "none");
    return c && { low: c[0], high: c[1] };
  }
  const g = typicalFor(i);
  return g && { low: g.low * i.qty, high: g.high * i.qty };
}
export function typicalTotal(items: Item[]) {
  let low = 0, high = 0, count = 0;
  for (const i of items) { const c = typicalCost(i); if (c) { low += c.low; high += c.high; count++; } }
  return { low, high, count };
}
/** Where a price sits against the typical range. Where the guide does not say if VAT is included, only a clear miss is called. */
export function verdict(price: number, vat: Shop["vat"], g: Guide): "above" | "below" | "typical" {
  const ex = vat === "inc" ? price / (1 + VAT_RATE) : price, inc = ex * (1 + VAT_RATE), known = g.vat === "inc";
  return (known ? inc : ex) > g.high + 1e-9 ? "above" : inc < g.low - 1e-9 ? "below" : "typical";
}
/** Turns the list into the same comparison used for uploaded quotes. */
export function toComparison(job: Job): ComparisonData | null {
  const items = job.items.filter((i) => i.qty && i.name.trim());
  const quotes: Quote[] = job.shops.map((s, n) => ({
    id: s.id, supplier: s.name.trim() || `Merchant ${n + 1}`, vat: s.vat, delivery: s.delivery, printedTotal: null,
    lines: items.filter((i) => s.prices[i.id]).map((i) => ({ id: i.id, description: i.name, unit: i.unit || "each", qty: i.qty, unitPrice: s.prices[i.id]!, lineTotal: null })),
  })).filter((q) => q.lines.length);
  if (quotes.length < 2) return null;
  return { quotes, hasList: false, rows: items.map((i) => ({ id: i.id, name: i.name, unit: i.unit || "each", need: i.qty, onList: true, checked: true, members: quotes.filter((q) => q.lines.some((l) => l.id === i.id)).map((q) => ({ quoteId: q.id, lineId: i.id, perUnit: 1, note: "" })) })) };
}
export const itemText = (i: Item) => `${i.qty ? `${i.qty.toLocaleString("en-GB")} ` : ""}${i.unit && !/^each$/i.test(i.unit) && i.qty ? `${i.unit}${i.qty === 1 || /[²³]$/.test(i.unit) ? "" : i.unit === "box" ? "es" : "s"} ` : ""}${i.name}`;

/** A link that carries the list after the #, so it is never sent to our server. Prices are left out on purpose. */
export function packList(job: Job): string {
  const bytes = new TextEncoder().encode(JSON.stringify([job.title, job.items.map((i) => (i.g ? [i.name, i.qty, i.unit, i.g] : [i.name, i.qty, i.unit]))]));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function unpackList(s: string): Job | null {
  try {
    const raw: unknown = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0))));
    if (!Array.isArray(raw) || !Array.isArray(raw[1])) return null;
    const items = raw[1].slice(0, LIMIT.items).filter((x): x is [string, number | null, string, string?] => Array.isArray(x) && typeof x[0] === "string" && !!x[0].trim())
      .map((x) => ({ id: newId(), name: x[0].slice(0, 200), qty: typeof x[1] === "number" && Number.isFinite(x[1]) && x[1] > 0 ? x[1] : null, unit: typeof x[2] === "string" ? x[2].slice(0, 20) : "", ...(typeof x[3] === "string" && guide(x[3]) ? { g: x[3] } : {}) }));
    return items.length ? { ...newJob(typeof raw[0] === "string" ? raw[0].slice(0, 80) : ""), items } : null;
  } catch { return null; }
}

const KEY = "joblists";
export type Saved = { open: string; jobs: Job[] };
export function loadJobs(): Saved {
  try { const s = JSON.parse(localStorage.getItem(KEY) ?? "") as Saved; if (Array.isArray(s.jobs) && s.jobs.length && s.jobs.every((j) => Array.isArray(j.items) && Array.isArray(j.shops))) return s; } catch {}
  const j = newJob(); return { open: j.id, jobs: [j] };
}
/** False when the browser will not keep it, such as in some private windows. */
export function saveJobs(s: Saved): boolean { try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; } }
/** Starts a new list from a ready-made job and opens it. */
export function addJob(title: string, lines: (Omit<Item, "id"> & { mine?: number | null })[]): boolean {
  const s = loadJobs(), j: Job = { ...newJob(title) }, prices: Shop["prices"] = {};
  // Prices the person typed in become the first set of prices on the list. They were asked for with VAT.
  for (const { mine, ...i } of lines) { const id = newId(); j.items.push({ ...i, id }); if (mine) prices[id] = mine; }
  if (Object.keys(prices).length) j.shops = [{ ...newShop(), name: "My prices", vat: "inc", prices }, newShop()];
  return saveJobs({ open: j.id, jobs: [j, ...s.jobs.filter((x) => x.items.length || x.title)].slice(0, LIMIT.jobs) });
}
/** Adds one item to whichever list is open. */
export function addToOpenJob(item: Omit<Item, "id">): "added" | "full" | "failed" {
  const s = loadJobs(), job = s.jobs.find((j) => j.id === s.open) ?? s.jobs[0];
  if (job.items.length >= LIMIT.items) return "full";
  job.items.push({ ...item, id: newId() });
  return saveJobs(s) ? "added" : "failed";
}
