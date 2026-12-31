import { VAT_RATE } from "./compare";
import { readyMix as g } from "./guide";
export type Pump = "none" | "line" | "boom";
export type Way = "own" | "lorry" | "site";
export type Range = [number, number];
const vat = (n: number) => n * (1 + VAT_RATE);
export const pumpCost = (p: Pump): Range => (p === "none" ? [0, 0] : [vat(g[p][0]), vat(g[p][1])]);

/** Typical cost including VAT, to the nearest £5. null means a minimum charge will decide it, so a figure would mislead. */
export function typical(way: Way, m3: number, pump: Pump): Range | null {
  const [pl, ph] = pumpCost(pump);
  const tidy = (a: number, b: number): Range => [Math.round((a + pl) / 5) * 5, Math.round((b + ph) / 5) * 5];
  if (way === "own") return [Math.round(vat(m3 * g.ownMix[0]) / 5) * 5, Math.round(vat(m3 * g.ownMix[1]) / 5) * 5];
  if (way === "site") return m3 < 1 ? null : tidy(vat(m3 * g.perM3[0] * (1 + g.onSiteExtra[0])), vat(m3 * g.perM3[1] * (1 + g.onSiteExtra[1])));
  const v = orderFor("lorry", m3), part = v % g.fullLoad !== 0;
  const one = (i: 0 | 1) => {
    const last = part ? v % g.fullLoad : g.fullLoad;
    return vat(v * g.perM3[i] + Math.max(0, g.smallLoad[i] - last) * g.perM3Short[i] + (part ? g.delivery[i] : 0));
  };
  return tidy(Math.max(g.minimum[0], one(0)), Math.max(g.minimum[1], one(1)));
}
/** Which way usually suits a job this size. */
export const suits = (m3: number): Way => (m3 < 0.5 ? "own" : m3 <= 3 ? "site" : "lorry");
/** A drum lorry is ordered ahead, so round up to the next half. On-site mixing is charged on what you use. */
export const orderFor = (way: "lorry" | "site", m3: number) => (way === "lorry" ? Math.ceil(m3 * 2 - 1e-6) / 2 : Math.ceil(m3 * 10 - 1e-6) / 10);

export type Quote = { name: string; way: "lorry" | "site"; rate: number | null; delivery: number | null; pump: number | null; other: number | null };
export const quoteTotal = (q: Quote, m3: number) => (q.rate ? Math.round((q.rate * orderFor(q.way, m3) + (q.delivery ?? 0) + (q.pump ?? 0) + (q.other ?? 0)) * 100) / 100 : null);

export function enquiry(a: { m3: number; place: string; mix: string; pump: Pump; when: string }) {
  return ["Hello,", "", `Please could you quote for about ${a.m3}m³ of concrete${a.place ? ` delivered to ${a.place}` : ""}${a.when.trim() ? `, needed ${a.when.trim()}` : ""}.`,
    `Mix: ${a.mix || "to be confirmed, please advise what you need from me"}.`,
    a.pump === "none" ? "The lorry can get to the pour." : `I also need a ${a.pump === "line" ? "line" : "boom"} pump. Please quote for it if you can.`, "",
    "Please list separately:", "- price per m³ and the smallest order", "- delivery and any part-load charge", "- how long I get to unload, and the waiting charge after that", "- pump, washout and Saturday charges", "- charges for returned concrete or cancelling", "- whether prices include VAT", "", "Thanks"].join("\n");
}

/** Firms found in public listings around Somerset and Dorset. Not a recommendation. */
const area = ["BA", "DT", "TA", "SP"];
const firms = [
  { name: "Hopkins Estates Concrete", town: "Wincanton", does: "Mixed on site" },
  { name: "Hopkins Concrete", town: "Wincanton and Bridgwater", does: "Ready-mixed, can arrange a pump" },
  { name: "S Morris", town: "Yeovil", does: "Ready-mixed" },
  { name: "Tor Multimix", town: "Somerset", does: "Ready-mixed, own line pump" },
];
export const firmsNear = (place: string | null) => (place && area.includes(place.match(/^[A-Z]+/)![0]) ? firms : []);
