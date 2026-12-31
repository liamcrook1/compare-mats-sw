import type { Kind } from "./calc";
/**
 * Typical prices from published guides and price lists. Never presented as a supplier's own price.
 * Each one needs a source and the month that source was checked. Refresh them every few months.
 */
type Source = { name: string; url: string; checked: string };
export type Guide = { id: string; name: string; kind: Kind | "timber"; unit: string; low: number; high: number; vat: "inc" | "unstated"; source: Source; note?: string; words: string[][] };
const S = {
  estimedes: { name: "Estimedes", url: "https://estimedes.co.uk/building-material-estimate", checked: "October 2026" },
  count: { name: "BuildersCount", url: "https://builderscount.com/uk/breeze-block-cost/", checked: "November 2026" },
  countOct: { name: "BuildersCount", url: "https://builderscount.com/uk/breeze-block-cost/", checked: "October 2026" },
  brick: { name: "Brick Calculator", url: "https://www.brickcalculator.co.uk/calculators/aggregate-calculator/", checked: "October 2026" },
  costs: { name: "BuildingCosts", url: "https://buildingcosts.co.uk/", checked: "2026" },
  expert: { name: "BuilderExpert", url: "https://builderexpert.uk/cost-estimation-software-for-construction", checked: "December 2026" },
  walls: { name: "Walls and Floors", url: "https://www.wallsandfloors.co.uk/blog/paving-slabs-guide/", checked: "2026" },
  mitcham: { name: "Mitcham BM", url: "https://www.mitchambm.co.uk/blog/plasterboard-types-what-are-the-different-options-and-their-uses", checked: "December 2026" },
  pinks: { name: "Pinks Insulation and Materials Market", url: "https://pinksinsulation.co.uk/product/celotex-insulation-boards-all-sizes/50mm/", checked: "December 2026" },
  notes: { name: "Renovation Notes and Insulation Warehouse Direct", url: "https://renovationnotes.com/articles/kingspan-celotex-pir-boards-sizes-cost/", checked: "December 2026" },
  bmd: { name: "Builders Merchants Direct", url: "https://www.buildersmerchantsdirect.co.uk/article/building-materials-cost-guide-2026", checked: "2026" },
  myqs: { name: "MyQS", url: "https://www.myqs.ai/blog/how-to-price-plastering-work-uk-2026", checked: "2026" },
} satisfies Record<string, Source>;

// words: each inner list is a set of alternatives, and one from every list must be in the search.
export const guides: Guide[] = [
  { id: "facing", name: "Facing bricks, machine-made", kind: "bricks", unit: "brick", low: 0.48, high: 1.08, vat: "inc", source: S.estimedes, note: "Handmade and reclaimed bricks cost more.", words: [["brick", "bricks"]] },
  { id: "engineering", name: "Class B engineering bricks", kind: "bricks", unit: "brick", low: 0.6, high: 0.8, vat: "unstated", source: { ...S.costs, url: "https://buildingcosts.co.uk/brick-cost-calculator/" }, words: [["engineering"], ["brick", "bricks"]] },
  { id: "dense100", name: "Dense concrete block, 100mm", kind: "blocks", unit: "block", low: 1.6, high: 2.7, vat: "inc", source: S.count, words: [["block", "blocks"]] },
  { id: "dense140", name: "Dense concrete block, 140mm", kind: "blocks", unit: "block", low: 2.92, high: 4.36, vat: "inc", source: S.countOct, words: [["block", "blocks"], ["140mm", "140"]] },
  { id: "aircrete", name: "Aircrete block, 100mm", kind: "blocks", unit: "block", low: 2.56, high: 3.13, vat: "inc", source: S.countOct, words: [["aircrete", "aerated", "thermalite", "celcon", "thermal"], ["block", "blocks", "aircrete", "thermalite", "celcon"]] },
  { id: "board", name: "Plasterboard, 12.5mm, 2400 x 1200mm", kind: "plasterboard", unit: "sheet", low: 10, high: 15, vat: "inc", source: S.estimedes, note: "Fire, moisture and acoustic boards cost more.", words: [["plasterboard", "plasterboards"]] },
  { id: "smallboard", name: "Plasterboard, 12.5mm, 1800 x 900mm", kind: "plasterboard", unit: "sheet", low: 8.5, high: 10, vat: "unstated", source: S.mitcham, words: [["plasterboard", "plasterboards"], ["1800", "1800x900", "900"]] },
  { id: "plaster", name: "Multi-finish plaster, 25kg", kind: "concrete", unit: "bag", low: 9, high: 12, vat: "unstated", source: S.myqs, words: [["plaster", "multifinish", "multi", "skim"]] },
  { id: "pir50", name: "PIR insulation, 50mm, 2400 x 1200mm", kind: "insulation", unit: "board", low: 25.22, high: 27.77, vat: "inc", source: S.pinks, words: [["insulation", "pir", "celotex", "kingspan"], ["50mm", "50"]] },
  { id: "pir100", name: "PIR insulation, 100mm, 2400 x 1200mm", kind: "insulation", unit: "board", low: 45, high: 70, vat: "inc", source: S.notes, words: [["insulation", "pir", "celotex", "kingspan"]] },
  { id: "slabs", name: "Concrete paving slabs", kind: "paving", unit: "m²", low: 10, high: 25, vat: "unstated", source: S.walls, note: "Sandstone starts at about £25 and porcelain at about £30 per m².", words: [["paving", "slab", "slabs"]] },
  { id: "cement", name: "Cement, 25kg", kind: "concrete", unit: "bag", low: 6.8, high: 9.5, vat: "unstated", source: S.bmd, words: [["cement"]] },
  { id: "sharp", name: "Sharp sand, bulk bag", kind: "sand", unit: "bulk bag", low: 42, high: 75, vat: "inc", source: S.brick, words: [["sand"]] },
  { id: "building", name: "Building sand, bulk bag", kind: "sand", unit: "bulk bag", low: 46, high: 60, vat: "unstated", source: S.costs, words: [["building", "soft"], ["sand"]] },
  { id: "mot", name: "MOT Type 1, bulk bag", kind: "subbase", unit: "bulk bag", low: 44, high: 80, vat: "inc", source: S.brick, words: [["mot", "type", "subbase", "hardcore"]] },
  { id: "gravel", name: "10mm gravel, bulk bag", kind: "gravel", unit: "bulk bag", low: 70, high: 90, vat: "unstated", source: S.brick, note: "Decorative stone costs more.", words: [["gravel", "shingle", "pea"]] },
  { id: "timber", name: "C16 timber, 47 x 100mm", kind: "timber", unit: "metre", low: 3, high: 5, vat: "inc", source: S.expert, words: [["timber", "c16", "c24", "joist", "joists", "4x2", "stud"]] },
  { id: "paint", name: "White contract matt, 10 litres", kind: "paint", unit: "tub", low: 24, high: 32, vat: "unstated", source: S.costs, note: "Leading trade brands cost more.", words: [["paint", "emulsion"]] },
];
export const guide = (id: string) => guides.find((g) => g.id === id)!;
/** The closest guide for a search, preferring the one that matches the most words. Finishing and accessory searches get none. */
export function guideFor(q: string): Guide | null {
  const t = new Set(q.toLowerCase().replace(/type\s*1/g, "mot").split(/[^a-z0-9]+/));
  if (["screw", "screws", "saw", "ties", "tie", "adhesive", "cutter", "trowel", "slip", "slips", "ready", "mixer", "roller", "brush", "tape"].some((w) => t.has(w))) return null;
  if (["reclaimed", "handmade"].some((w) => t.has(w)) || (t.has("block") && t.has("paving"))) return null;
  const hits = guides.filter((g) => g.words.every((alt) => alt.some((w) => t.has(w))));
  return hits.sort((a, b) => b.words.length - a.words.length)[0] ?? null;
}

/** Ready-mix figures. Published without VAT, except the smallest order, whose VAT basis is not stated. */
export const readyMix = {
  perM3: [105, 130], smallLoad: [3, 4], perM3Short: [15, 30], delivery: [50, 200], fullLoad: 6, minimum: [300, 500],
  onSiteExtra: [0.15, 0.25], ownMix: [150, 200], line: [275, 550], boom: [500, 800], fibre: [30, 35],
  sources: [{ name: "Build Journal", url: "https://buildjournal.co.uk/concrete-cost-guide-uk/" }, { name: "Checkatrade, August 2026", url: "https://www.checkatrade.com/blog/cost-guides/ready-mix-concrete-cost/" }],
} as const;
