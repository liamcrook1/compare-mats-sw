import { guide, type Guide } from "./guide";
/** Quantities for common materials. Every assumption is shown to the person using it. */
export type Kind = "bricks" | "blocks" | "plasterboard" | "insulation" | "paving" | "concrete" | "sand" | "subbase" | "gravel" | "paint";
type Field = "length" | "height" | "width" | "depth" | "area" | "coats";
export type Material = { kind: Kind; name: string; search: string; fields: Field[]; start: Partial<Record<Field, number>>; unit: [string, string]; spare: number; extra: { label: string; said: string }; also?: string; how: string; guide?: { id: string; each?: number }; variants?: { label: string; value: number; guide?: { id: string; each?: number } | null }[]; variantLabel?: string };

const cuts = { label: "Spare for cuts", said: "spare for cuts" }, breakages = { label: "Spare for cuts and breakages", said: "spare for cuts and breakages" };
/** A bulk bag holds about 850kg. */
const BAG = 0.85;

export const materials: Material[] = [
  { kind: "bricks", name: "Bricks", search: "facing bricks", fields: ["length", "height"], start: { length: 4, height: 2 }, unit: ["brick", "bricks"], spare: 10, extra: breakages, variantLabel: "Wall", variants: [{ label: "Single skin", value: 60 }, { label: "One brick thick", value: 120 }], guide: { id: "facing" }, how: "Standard 215 x 65mm bricks with 10mm joints: 60 per m² for a single skin." },
  { kind: "blocks", name: "Blocks", search: "dense concrete block 100mm", fields: ["length", "height"], start: { length: 6, height: 2.4 }, unit: ["block", "blocks"], spare: 5, extra: breakages, guide: { id: "dense100" }, how: "Standard 440 x 215mm blocks with 10mm joints: just under 10 per m²." },
  { kind: "plasterboard", name: "Plasterboard", search: "plasterboard 12.5mm", fields: ["length", "height"], start: { length: 5, height: 2.4 }, unit: ["sheet", "sheets"], spare: 10, extra: cuts, variantLabel: "Sheet", variants: [{ label: "2400 x 1200mm", value: 2.88, guide: { id: "board" } }, { label: "1800 x 900mm", value: 1.62, guide: { id: "smallboard" } }], how: "Wall or ceiling area divided by the size of one sheet." },
  { kind: "insulation", name: "Insulation", search: "insulation board", fields: ["length", "width"], start: { length: 5, width: 4 }, unit: ["board", "boards"], spare: 5, extra: cuts, variantLabel: "Board", variants: [{ label: "50mm, 2400 x 1200", value: 2.88, guide: { id: "pir50" } }, { label: "100mm, 2400 x 1200", value: 2.88, guide: { id: "pir100" } }, { label: "Cavity, 1200 x 450", value: 0.54, guide: null }], how: "Area divided by the size of one board, for one layer." },
  { kind: "paving", name: "Paving", search: "paving slabs", fields: ["length", "width"], start: { length: 5, width: 4 }, unit: ["slab", "slabs"], spare: 10, extra: cuts, variantLabel: "Slab", variants: [{ label: "600 x 600mm", value: 0.36, guide: { id: "slabs", each: 0.36 } }, { label: "900 x 600mm", value: 0.54, guide: { id: "slabs", each: 0.54 } }, { label: "450 x 450mm", value: 0.2025, guide: { id: "slabs", each: 0.2025 } }], how: "Area divided by the size of one slab. Joints are left out, so it errs on the generous side." },
  { kind: "concrete", name: "Concrete", search: "concrete mix 20kg", fields: ["length", "width", "depth"], start: { length: 6, width: 4, depth: 150 }, unit: ["20kg bag", "20kg bags"], spare: 10, extra: { label: "Contingency", said: "contingency for uneven ground and spillage" }, how: "About 108 bags of 20kg dry mix per m³. Check the bag, as mixes differ." },
  { kind: "sand", name: "Sand", search: "sharp sand bulk bag", fields: ["length", "width", "depth"], start: { length: 5, width: 4, depth: 40 }, unit: ["bulk bag", "bulk bags"], spare: 10, extra: { label: "Extra for settling", said: "extra for settling and loss" }, guide: { id: "sharp" }, how: "For a bed of sharp sand, at about 1.6 tonnes per m³ and 850kg to a bulk bag." },
  { kind: "subbase", name: "Sub-base", search: "MOT type 1 bulk bag", fields: ["length", "width", "depth"], start: { length: 5, width: 4, depth: 100 }, unit: ["bulk bag", "bulk bags"], spare: 10, extra: { label: "Extra for uneven ground", said: "extra for uneven ground" }, guide: { id: "mot" }, how: "About 2.1 tonnes per m³ of Type 1 once compacted, and 850kg to a bulk bag." },
  { kind: "gravel", name: "Gravel", search: "gravel bulk bag", fields: ["length", "width", "depth"], start: { length: 5, width: 3, depth: 50 }, unit: ["bulk bag", "bulk bags"], spare: 5, extra: { label: "Extra for settling", said: "extra for settling" }, guide: { id: "gravel" }, how: "About 1.6 tonnes per m³ of loose gravel, and 850kg to a bulk bag." },
  { kind: "paint", name: "Paint", search: "white emulsion paint", fields: ["area", "coats"], start: { area: 40, coats: 2 }, unit: ["litre", "litres"], spare: 0, extra: { label: "Extra for touch-ups", said: "extra for touch-ups" }, guide: { id: "paint", each: 0.1 }, how: "About 12m² per litre on smooth, sealed walls. New plaster and rough walls need more." },
];

export type Result = { need: number; area: number; tonnes?: number; m3?: number };
/** null until every box holds a sensible number. */
export function work(m: Material, v: Partial<Record<Field, number | null>>, variant: number, spare: number): Result | null {
  const n = m.fields.map((f) => v[f]);
  if (n.some((x) => !x || !Number.isFinite(x) || x <= 0 || x > 10_000)) return null;
  const g = (f: Field) => v[f] ?? 0;
  const area = m.kind === "paint" ? g("area") : g("length") * (g("height") || g("width"));
  const each = m.variants?.[variant]?.value ?? 1;
  const m3 = area * (g("depth") / 1000), more = 1 + spare / 100;
  const density = { sand: 1.6, subbase: 2.1, gravel: 1.6 }[m.kind as string];
  // The tiny allowance stops 480.0000001 turning into 481.
  const up = (x: number) => Math.ceil(x - 1e-6);
  if (density) { const tonnes = m3 * density * more; return { area, tonnes, need: up(tonnes / BAG) }; }
  if (m.kind === "concrete") return { area, m3: m3 * more, need: up(m3 * 108 * more) };
  if (m.kind === "paint") return { area, need: up(((area * g("coats")) / 12) * more * 10) / 10 };
  return { area, need: up((m.kind === "bricks" ? area * each : m.kind === "blocks" ? area / (0.45 * 0.225) : area / each) * more) };
}
/** What the whole amount typically costs. Paint is bought in 10 litre tubs, so part tubs count as whole ones. */
export function cost(m: Material, r: Result, variant: number): { guide: Guide; low: number; high: number } | null {
  const v = m.variants?.[variant], ref = v && "guide" in v ? v.guide : m.guide;
  if (!ref) return null;
  const g = guide(ref.id), n = m.kind === "paint" ? Math.ceil(r.need * 0.1 - 1e-6) : r.need * (ref.each ?? 1);
  return { guide: g, low: n * g.low, high: n * g.high };
}
export type { Field };
