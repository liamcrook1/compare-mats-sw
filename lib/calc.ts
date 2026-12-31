/** Quantities for common materials. Every assumption is shown to the person using it. */
export type Kind = "bricks" | "blocks" | "plasterboard" | "insulation" | "paving" | "concrete" | "subbase" | "gravel" | "paint";
type Field = "length" | "height" | "width" | "depth" | "area" | "coats";
export type Material = { kind: Kind; name: string; search: string; fields: Field[]; start: Partial<Record<Field, number>>; unit: [string, string]; spare: number; how: string; variants?: { label: string; value: number }[]; variantLabel?: string };

export const materials: Material[] = [
  { kind: "bricks", name: "Bricks", search: "facing bricks", fields: ["length", "height"], start: { length: 4, height: 2 }, unit: ["brick", "bricks"], spare: 10, variantLabel: "Wall", variants: [{ label: "Single skin", value: 60 }, { label: "One brick thick", value: 120 }], how: "Standard 215 x 65mm bricks with 10mm joints: 60 per m² for a single skin." },
  { kind: "blocks", name: "Blocks", search: "dense concrete block 100mm", fields: ["length", "height"], start: { length: 6, height: 2.4 }, unit: ["block", "blocks"], spare: 5, how: "Standard 440 x 215mm blocks with 10mm joints: just under 10 per m²." },
  { kind: "plasterboard", name: "Plasterboard", search: "plasterboard 12.5mm", fields: ["length", "height"], start: { length: 5, height: 2.4 }, unit: ["sheet", "sheets"], spare: 10, variantLabel: "Sheet", variants: [{ label: "2400 x 1200mm", value: 2.88 }, { label: "1800 x 900mm", value: 1.62 }], how: "Wall or ceiling area divided by the size of one sheet." },
  { kind: "insulation", name: "Insulation", search: "insulation board", fields: ["length", "width"], start: { length: 5, width: 4 }, unit: ["board", "boards"], spare: 5, variantLabel: "Board", variants: [{ label: "2400 x 1200mm", value: 2.88 }, { label: "1200 x 450mm", value: 0.54 }], how: "Area divided by the size of one board, for one layer." },
  { kind: "paving", name: "Paving", search: "paving slabs", fields: ["length", "width"], start: { length: 5, width: 4 }, unit: ["slab", "slabs"], spare: 10, variantLabel: "Slab", variants: [{ label: "600 x 600mm", value: 0.36 }, { label: "900 x 600mm", value: 0.54 }, { label: "450 x 450mm", value: 0.2025 }], how: "Area divided by the size of one slab. Joints are left out, so it errs on the generous side." },
  { kind: "concrete", name: "Concrete", search: "concrete mix 20kg", fields: ["length", "width", "depth"], start: { length: 2, width: 1, depth: 100 }, unit: ["20kg bag", "20kg bags"], spare: 10, how: "About 108 bags of 20kg dry mix per m³. Check the bag, as mixes differ." },
  { kind: "subbase", name: "Sub-base", search: "MOT type 1 bulk bag", fields: ["length", "width", "depth"], start: { length: 5, width: 4, depth: 100 }, unit: ["tonne", "tonnes"], spare: 10, how: "About 2.1 tonnes per m³ of Type 1 once compacted. A bulk bag is often around 0.8 tonnes, but ask." },
  { kind: "gravel", name: "Gravel", search: "gravel 20mm bulk bag", fields: ["length", "width", "depth"], start: { length: 5, width: 3, depth: 50 }, unit: ["tonne", "tonnes"], spare: 5, how: "About 1.6 tonnes per m³ of loose gravel. A bulk bag is often around 0.8 tonnes, but ask." },
  { kind: "paint", name: "Paint", search: "white emulsion paint", fields: ["area", "coats"], start: { area: 40, coats: 2 }, unit: ["litre", "litres"], spare: 0, how: "About 12m² per litre on smooth, sealed walls. New plaster and rough walls need more." },
];

/** null until every box holds a sensible number. */
export function work(m: Material, v: Partial<Record<Field, number | null>>, variant: number, spare: number): { need: number; exact: number; area: number } | null {
  const n = m.fields.map((f) => v[f]);
  if (n.some((x) => !x || !Number.isFinite(x) || x <= 0 || x > 10_000)) return null;
  const g = (f: Field) => v[f] ?? 0;
  const area = m.kind === "paint" ? g("area") : g("length") * (g("height") || g("width"));
  const each = m.variants?.[variant]?.value ?? 1;
  const base = {
    bricks: area * each, blocks: area / (0.45 * 0.225), plasterboard: area / each, insulation: area / each, paving: area / each,
    concrete: area * (g("depth") / 1000) * 108, subbase: area * (g("depth") / 1000) * 2.1, gravel: area * (g("depth") / 1000) * 1.6, paint: (area * g("coats")) / 12,
  }[m.kind];
  const exact = base * (1 + spare / 100);
  const loose = m.unit[0] === "tonne" || m.unit[0] === "litre";
  // The tiny allowance stops 480.0000001 turning into 481.
  return { exact, area, need: loose ? Math.ceil(exact * 10 - 1e-6) / 10 : Math.ceil(exact - 1e-6) };
}
export type { Field };
