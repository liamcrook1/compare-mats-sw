import type { Item } from "./joblist";
import type { PictureKind } from "./guide";
/** `min` is the smallest sensible number. Sizes start above nothing, while an allowance may be 0. */
export type FieldDef = { key: string; label: string; start: number; min?: number; max?: number; options?: { label: string; value: number }[] };
export type Line = Omit<Item, "id">;
type Values = Record<string, number>;
export type Extra = { key: string; name: string; basis: string; line: (v: Values) => Line };
export type Template = { id: string; name: string; title: string; kind: PictureKind; fields: FieldDef[]; settings: FieldDef[]; build: (v: Values) => Line[]; extras: Extra[]; leaves: string };

const up = (n: number) => Math.ceil(n - 1e-6);
const one = (n: number) => up(n * 10) / 10;
const line = (name: string, qty: number, unit: string, g?: string): Line => ({ name, qty, unit, ...(g ? { g } : {}) });
/** Bulk bags of 850kg. */
const bags = (m3: number, density: number) => up((m3 * density) / 0.85);
const mot = (area: number, mm: number, spare: number) => line("MOT Type 1", bags(((area * mm) / 1000) * more(spare), 2.1), "bulk bag", "mot");
const more = (pct: number) => 1 + pct / 100;
const size = (key: string, label: string, start: number): FieldDef => ({ key, label: `${label} (m)`, start, min: 0.05, max: 500 });
const L = (n: number) => size("l", "Length", n), W = (n: number) => size("w", "Width", n), H = (n: number) => size("h", "Height", n);
const pct = (key: string, label: string, start: number): FieldDef => ({ key, label: `${label} (%)`, start, max: 100 });
const mm = (key: string, label: string, start: number, min = 0): FieldDef => ({ key, label: `${label} (mm)`, start, min, max: 2000 });
const each = (key: string, label: string, start: number, min = 0.1): FieldDef => ({ key, label, start, min, max: 1000 });
/** Dug-out ground takes up about 30% more room in a skip. 4 yard is about 3m³, 6 yard 4.5m³ and 8 yard 6m³. */
function skip(solid: number): Line {
  const v = solid * 1.3;
  return v <= 3 ? line("Skip hire, 4 yard", 1, "skip", "skip4") : v <= 4.5 ? line("Skip hire, 6 yard", 1, "skip", "skip6") : line("Skip hire, 8 yard", up(v / 6), "skip", "skip8");
}
const dig = (depth: (v: Values) => number): Extra => ({ key: "skip", name: "Skip for what you dig out", basis: "Sized from your depths, plus 30% as loose soil takes more room", line: (v) => skip(v.l * v.w * depth(v) / 1000) });

export const templates: Template[] = [
  { id: "patio", name: "Patio", title: "Patio materials", kind: "paving", fields: [L(5), W(4)],
    settings: [mm("sub", "MOT Type 1 depth", 100), pct("extra", "Extra MOT and sand, uneven ground", 10), mm("bed", "Mortar bed depth", 40), pct("spare", "Spare slabs", 10), each("mix", "Cement bags per m³ of mortar", 12, 0)],
    build: ({ l, w, sub, extra, bed, spare, mix }) => { const a = l * w, m = (a * bed) / 1000; return [line("Concrete paving slabs", one(a * more(spare)), "m²", "slabs"), mot(a, sub, extra), line("Sharp sand", bags(m * more(extra), 1.6), "bulk bag", "sharp"), line("Cement, 25kg", up(m * mix), "bag", "cement")]; },
    extras: [{ key: "joint", name: "Jointing compound", basis: "One 15kg tub for every 12m²", line: ({ l, w }) => line("Paving jointing compound, 15kg", up((l * w) / 12), "tub", "jointing") }, { key: "edge", name: "Concrete edging", basis: "All the way round", line: ({ l, w }) => line("Concrete edging kerbs, 915mm", up((2 * (l + w)) / 0.915), "each", "edging") }, { key: "weed", name: "Weed membrane", basis: "The whole area plus 10% for overlaps", line: ({ l, w }) => line("Weed membrane", one(l * w * 1.1), "m²") }, dig((v) => v.sub + v.bed + 40)],
    leaves: "Labour, delivery, drainage and tool hire." },
  { id: "garden-wall", name: "Garden wall", title: "Garden wall materials", kind: "bricks", fields: [L(6), H(1), { key: "t", label: "Thickness", start: 120, options: [{ label: "One brick (215mm)", value: 120 }, { label: "Half brick (102mm)", value: 60 }] }],
    settings: [pct("spare", "Spare bricks", 10), each("cem", "Cement bags per 1,000 bricks", 6, 0), each("sand", "Bulk bags of sand per 1,000 bricks", 0.9, 0), mm("fw", "Footing width, if added", 450, 1), mm("fd", "Footing depth, if added", 250, 1)],
    build: ({ l, h, t, spare, cem, sand }) => { const n = up(l * h * t * more(spare)); return [line("Facing bricks", n, "", "facing"), line("Cement, 25kg", up((n * cem) / 1000), "bag", "cement"), line("Building sand", up((n * sand) / 1000), "bulk bag", "building")]; },
    extras: [{ key: "foot", name: "Concrete footing", basis: "Your footing size above, plus 10%", line: ({ l, fw, fd }) => line("Concrete for the footing", one((l * fw * fd * 1.1) / 1e6), "m³") }, { key: "cope", name: "Coping stones", basis: "600mm long, with 5% spare", line: ({ l }) => line("Coping stones, 600mm", up((l * 1.05) / 0.6), "each") }, { key: "dpc", name: "Damp-proof course", basis: "30m rolls, with 5% for laps", line: ({ l }) => line("Damp-proof course, 30m roll", up((l * 1.05) / 30), "roll") }, { key: "skip", name: "Skip for the footing", basis: "Sized from the footing, plus 30% for loose soil", line: ({ l, fw, fd }) => skip((l * fw * fd) / 1e6) }],
    leaves: "Piers, labour and delivery. Get advice on the footing, and on any wall over 1m high or holding back soil." },
  { id: "shed-base", name: "Shed base", title: "Shed base materials", kind: "concrete", fields: [L(3), W(2.4)],
    settings: [mm("con", "Concrete depth", 100), mm("sub", "MOT Type 1 depth", 100), pct("extra", "Extra MOT, uneven ground", 10), pct("spare", "Contingency on concrete", 10)],
    build: ({ l, w, con, sub, extra, spare }) => [line("Concrete", one((l * w * con * more(spare)) / 1000), "m³"), mot(l * w, sub, extra)],
    extras: [{ key: "edge", name: "Timber edging", basis: "All the way round, in 1.83m boards", line: ({ l, w }) => line("Timber gravel boards, 22 x 150mm, 1.83m", up((2 * (l + w)) / 1.83), "each", "timberboard") }, { key: "dpm", name: "Damp-proof membrane", basis: "4 x 25m rolls, with 20% for laps and edges", line: ({ l, w }) => line("Damp-proof membrane, 1200 gauge, 4 x 25m", up((l * w * 1.2) / 100), "roll", "dpm") }, { key: "mesh", name: "Steel mesh", basis: "A142 mesh, with 15% for laps", line: ({ l, w }) => line("A142 steel mesh", one(l * w * 1.15), "m²") }, dig((v) => v.con + v.sub)],
    leaves: "Labour, delivery and tool hire." },
  { id: "driveway", name: "Block paved drive", title: "Block paved driveway materials", kind: "paving", fields: [L(8), W(4)],
    settings: [mm("sub", "MOT Type 1 depth", 150), pct("extra", "Extra MOT and sand, uneven ground", 10), mm("bed", "Sharp sand depth", 40), pct("spare", "Spare blocks", 8), each("kiln", "Area one bag of kiln-dried sand fills (m²)", 8)],
    build: ({ l, w, sub, extra, bed, spare, kiln }) => { const a = l * w; return [line("Concrete block paving", one(a * more(spare)), "m²", "blockpaving"), mot(a, sub, extra), line("Sharp sand", bags((a * bed * more(extra)) / 1000, 1.6), "bulk bag", "sharp"), line("Concrete edging kerbs, 915mm", up((2 * (l + w)) / 0.915), "each", "edging"), line("Kiln-dried sand, 25kg", up(a / kiln), "bag", "kilnsand")]; },
    extras: [{ key: "haunch", name: "Concrete to hold the edging", basis: "About 0.02m³ for each metre", line: ({ l, w }) => line("Concrete for edging", one(2 * (l + w) * 0.02), "m³") }, { key: "geo", name: "Geotextile membrane", basis: "The whole area plus 10% for overlaps", line: ({ l, w }) => line("Geotextile membrane", one(l * w * 1.1), "m²") }, { key: "drain", name: "Drainage channel", basis: "Across the width, in 1m lengths", line: ({ w }) => line("Drainage channel, 1m", up(w), "each") }, dig((v) => v.sub + v.bed + 50)],
    leaves: "Labour, delivery and plate hire. A front drive over 5m² may need planning permission unless the water drains on your own land." },
  { id: "stud-wall", name: "Stud wall", title: "Stud wall materials", kind: "timber", fields: [L(4), H(2.4)],
    settings: [mm("gap", "Stud spacing", 400, 100), each("nog", "Rows of noggins", 1, 0), { key: "sides", label: "Sides to board", start: 2, options: [{ label: "Both", value: 2 }, { label: "One", value: 1 }] }, pct("spare", "Spare board", 10), each("cov", "Area one bag of plaster covers (m²)", 10)],
    build: ({ l, h, gap, nog, sides, spare, cov }) => { const studs = (up((l * 1000) / gap) + 1) * up(h / 2.4), rails = up(((2 + nog) * l) / 2.4), a = sides * l * h, boards = up((a * more(spare)) / 2.88); return [line("CLS stud timber, 38 x 89mm, 2.4m", studs + rails, "length", "cls"), line("Plasterboard, 12.5mm, 2400 x 1200mm", boards, "sheet", "board"), line("Multi-finish plaster, 25kg", up(a / cov), "bag", "plaster"), line("Drywall screws, 38mm, box of 1,000", up((boards * 36) / 1000), "box")]; },
    extras: [{ key: "wool", name: "Mineral wool in the wall", basis: "100mm roll over the wall area, plus 5%", line: ({ l, h }) => line("Loft insulation roll, 100mm", one(l * h * 1.05), "m²", "loft100") }, { key: "scrim", name: "Scrim tape", basis: "About 1.2m for each m² of board", line: ({ l, h, sides }) => line("Scrim tape, 50mm x 90m", up((sides * l * h * 1.2) / 90), "roll", "scrim") }, { key: "screws", name: "Framing screws", basis: "About 6 for each stud", line: ({ l, gap }) => line("Wood screws, 5 x 80mm, pack of 100", up(((up((l * 1000) / gap) + 1) * 6) / 100), "pack", "screws") }, { key: "door", name: "Door lining set", basis: "One door", line: () => line("Door lining set", 1, "each") }],
    leaves: "Labour, delivery and electrics. Not for load-bearing walls. A door opening uses less board but needs extra studs." },
  { id: "board-and-skim", name: "Board and skim a room", title: "Board and skim a room", kind: "plasterboard", fields: [L(4), W(3.5), H(2.4)],
    settings: [each("off", "Windows and doors to take off (m²)", 0, 0), pct("spare", "Spare board", 10), each("cov", "Area one bag of plaster covers (m²)", 10)],
    build: ({ l, w, h, off, spare, cov }) => { const a = Math.max(0, 2 * (l + w) * h + l * w - off), boards = up((a * more(spare)) / 2.88); return [line("Plasterboard, 12.5mm, 2400 x 1200mm", boards, "sheet", "board"), line("Multi-finish plaster, 25kg", up(a / cov), "bag", "plaster"), line("Drywall screws, 38mm, box of 1,000", up((boards * 36) / 1000), "box")]; },
    extras: [{ key: "stick", name: "Plasterboard adhesive", basis: "For the walls only, one bag for every 2 boards", line: ({ l, w, h, off }) => line("Plasterboard adhesive, 25kg", up(Math.max(0, 2 * (l + w) * h - off) / 5.76), "bag", "drywall") }, { key: "scrim", name: "Scrim tape", basis: "About 1.2m for each m² of board", line: ({ l, w, h }) => line("Scrim tape, 50mm x 90m", up(((2 * (l + w) * h + l * w) * 1.2) / 90), "roll", "scrim") }, { key: "bead", name: "Angle beads", basis: "Allows for one window and one doorway", line: () => line("Angle bead", 5, "length", "bead") }, { key: "pva", name: "PVA", basis: "One 5 litre tub", line: () => line("PVA, 5 litres", 1, "tub") }, { key: "skip", name: "Skip for old plaster", basis: "About 20mm over the walls and ceiling", line: ({ l, w, h }) => skip((2 * (l + w) * h + l * w) * 0.02) }],
    leaves: "Labour, delivery, battens and electrics." },
  { id: "fence", name: "Fence", title: "Fence materials", kind: "fence", fields: [L(11), { key: "t", label: "Panel", start: 0, options: [{ label: "Closeboard", value: 0 }, { label: "Lap", value: 1 }] }],
    settings: [{ key: "pw", label: "Panel width (m)", start: 1.83, min: 0.3, max: 5 }, each("mix", "Bags of post mix for each post", 2, 0)],
    build: ({ l, t, pw, mix }) => { const bays = up(l / pw); return [t ? line("Lap fence panels, 6 x 6ft", bays, "each", "lappanel") : line("Closeboard fence panels, 6 x 6ft", bays, "each", "closeboard"), line("Slotted concrete fence posts", bays + 1, "each", "concretepost"), line("Concrete gravel boards, 6ft x 6in", bays, "each", "gravelboard"), line("Post mix concrete, 20kg", up((bays + 1) * mix), "bag", "postmix")]; },
    extras: [{ key: "gate", name: "Garden gate", basis: "One 6ft gate, with hinges and latch extra", line: () => line("Wooden garden gate, 6ft", 1, "each", "gate") }, { key: "skip", name: "Skip for the old fence", basis: "One 4 yard skip for every 20m", line: ({ l }) => line("Skip hire, 4 yard", up(l / 20), "skip", "skip4") }],
    leaves: "Labour, delivery and corner posts." },
  { id: "lawn", name: "New lawn", title: "New lawn materials", kind: "lawn", fields: [L(8), W(5)],
    settings: [mm("soil", "Topsoil depth", 50), pct("spare", "Spare turf", 5), each("bag", "Litres in a bulk bag of topsoil", 600, 1)],
    build: ({ l, w, soil, spare, bag }) => [line("Lawn turf", one(l * w * more(spare)), "m²", "turf"), line("Topsoil", up((l * w * soil) / bag), "bulk bag", "topsoil")],
    extras: [{ key: "edge", name: "Timber edging", basis: "All the way round, in 1.83m boards", line: ({ l, w }) => line("Timber gravel boards, 22 x 150mm, 1.83m", up((2 * (l + w)) / 1.83), "each", "timberboard") }, { key: "feed", name: "Pre-turf feed", basis: "One box for every 40m²", line: ({ l, w }) => line("Pre-turf lawn feed", up((l * w) / 40), "box") }, dig((v) => v.soil)],
    leaves: "Labour, delivery and rotavator hire." },
  { id: "decking", name: "Decking", title: "Decking materials", kind: "timber", fields: [L(4.8), W(3.6)],
    settings: [mm("bw", "Board width", 120, 20), mm("gap", "Gap between boards", 5), pct("spare", "Spare boards", 10), mm("js", "Joist spacing", 400, 100), { key: "ps", label: "Post spacing (m), if added", start: 1.5, min: 0.3, max: 10 }],
    build: ({ l, w, bw, gap, spare, js }) => { const cover = (bw + gap) / 1000, joists = up((l * 1000) / js) + 1; return [line("Treated decking boards, 32mm, 3.6m", up((l * w * more(spare)) / (3.6 * cover)), "length", "decking"), line("C24 treated timber, 47 x 150mm", up((joists * w + 2 * l) * 1.05), "metre", "timber150"), line("Decking screws, pack of 100", up((up(w / cover) * joists * 2) / 100), "pack")]; },
    extras: [{ key: "post", name: "Support posts", basis: "Your spacing above, four short posts from each 2.4m length", line: ({ l, w, ps }) => line("Timber fence posts, 100 x 100mm, 2.4m", up(((up(l / ps) + 1) * (up(w / ps) + 1)) / 4), "each", "timberpost") }, { key: "mix", name: "Post mix", basis: "One bag for each support", line: ({ l, w, ps }) => line("Post mix concrete, 20kg", (up(l / ps) + 1) * (up(w / ps) + 1), "bag", "postmix") }, { key: "hang", name: "Joist hangers", basis: "One at each end of every joist", line: ({ l, js }) => line("Joist hangers, timber to timber, 47mm", 2 * (up((l * 1000) / js) + 1), "each", "hanger") }, { key: "weed", name: "Weed membrane", basis: "The whole area plus 10%", line: ({ l, w }) => line("Weed membrane", one(l * w * 1.1), "m²") }],
    leaves: "Labour, delivery, steps and handrails." },
  { id: "tile-wall", name: "Tile a wall", title: "Wall tiling materials", kind: "tile", fields: [L(4), H(2.4)],
    settings: [each("off", "Windows and doors to take off (m²)", 0, 0), pct("spare", "Spare tiles", 10), each("ac", "Area one bag of adhesive covers (m²)", 4.5), each("gc", "Area one bag of grout covers (m²)", 7)],
    build: ({ l, h, off, spare, ac, gc }) => { const a = Math.max(0, l * h - off); return [line("Ceramic wall tiles", one(a * more(spare)), "m²", "walltile"), line("Tile adhesive, 20kg", up(a / ac), "bag", "tileadhesive"), line("Tile grout, 5kg", up(a / gc), "bag", "grout")]; },
    extras: [{ key: "seal", name: "Sealant", basis: "One tube for every 10m around the edge", line: ({ l, h }) => line("Silicone sealant, 310ml", up((l + 2 * h) / 10), "tube", "silicone") }, { key: "trim", name: "Tile trim", basis: "Both ends, in 2.5m lengths", line: ({ h }) => line("Tile trim, 2.5m", up((2 * h) / 2.5), "length") }, { key: "tank", name: "Tanking kit", basis: "For showers and wet areas, one kit", line: () => line("Tanking kit", 1, "each") }],
    leaves: "Labour, delivery, primer and backer board." },
  { id: "loft", name: "Loft insulation", title: "Loft insulation materials", kind: "insulation", fields: [L(8), W(6)],
    settings: [pct("spare", "Spare", 5), each("board", "Area to board, if added (m²)", 10)],
    build: ({ l, w, spare }) => [line("Loft insulation roll, 100mm", one(l * w * more(spare)), "m²", "loft100"), line("Loft insulation roll, 200mm", one(l * w * more(spare)), "m²", "loft200")],
    extras: [{ key: "boards", name: "Loft boards", basis: "Your area above, plus 5%", line: ({ board }) => line("Loft boards, 18mm chipboard", one(board * 1.05), "m²", "loftboard") }, { key: "legs", name: "Loft legs", basis: "One pack of 12 for every 3.2m² of boards", line: ({ board }) => line("Loft legs, pack of 12", up(board / 3.2), "pack", "loftleg") }],
    leaves: "Labour, delivery, a loft ladder and eaves vents. Uses 100mm between the joists and 200mm across them. Keep eaves ventilation clear." },
  { id: "roof", name: "Tiled roof", title: "Tiled roof materials", kind: "roof", fields: [size("l", "Ridge length", 8), size("w", "Slope length", 4.5), { key: "t", label: "Slopes", start: 2, options: [{ label: "Both sides", value: 2 }, { label: "One side", value: 1 }] }],
    settings: [each("n", "Tiles per m²", 10), mm("bg", "Batten spacing", 345, 50), pct("spare", "Spare", 5), each("mc", "Roof area one roll of membrane covers (m²)", 43)],
    build: ({ l, w, t, n, bg, spare, mc }) => { const a = l * w * t; return [line("Concrete interlocking roof tiles", up(a * n * more(spare)), "each", "rooftile"), line("Roof batten, 25 x 38mm, 4.8m", up(((up((w * 1000) / bg) + 1) * l * t * more(spare)) / 4.8), "length", "batten"), line("Breathable roof membrane, 50m roll", up(a / mc), "roll", "membrane")]; },
    extras: [{ key: "ridge", name: "Ridge tiles", basis: "450mm long, along the whole ridge", line: ({ l }) => line("Concrete ridge tiles", up(l / 0.45), "each", "ridge") }, { key: "dry", name: "Dry ridge kit", basis: "One for every 6m of ridge", line: ({ l }) => line("Dry ridge kit, 6m", up(l / 6), "kit", "dryridge") }, { key: "verge", name: "Dry verge units", basis: "Both ends of each slope, about 3 for each metre", line: ({ w, t }) => line("Dry verge units", up(2 * w * t * 3), "each", "verge") }, { key: "lead", name: "Lead flashing", basis: "One 3m roll to start from", line: () => line("Lead flashing, code 4, 3m roll", 1, "roll") }],
    leaves: "Labour, scaffolding, delivery, clips, nails and eaves pieces. Tile count depends on the tile and the pitch, so check the maker’s figures." },
];
export const template = (id: string) => templates.find((t) => t.id === id) ?? null;
export const starts = (t: Template): Record<string, number | null> => Object.fromEntries([...t.fields, ...t.settings].map((f) => [f.key, f.start]));
const sound = (f: FieldDef, x: number | null | undefined): x is number => x !== null && x !== undefined && Number.isFinite(x) && (f.options ? f.options.some((o) => o.value === x) : x >= (f.min ?? 0) && x <= (f.max ?? 500));
/** null until every size and assumption is sensible. Lines that come to nothing are left out. */
export function buildJob(t: Template, given: Record<string, number | null>, extras: string[] = []): Line[] | null {
  const v = { ...starts(t), ...given };
  if (![...t.fields, ...t.settings].every((f) => sound(f, v[f.key]))) return null;
  const n = v as Values;
  return [...t.build(n), ...t.extras.filter((e) => extras.includes(e.key)).map((e) => e.line(n))].filter((l) => l.qty! > 0);
}
