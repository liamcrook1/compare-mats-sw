import { describe, expect, it } from "vitest";
import { guide, guideFor, guides } from "../lib/guide";
import { packList, newJob, typicalCost, typicalFor, unpackList } from "../lib/joblist";
import { buildJob, starts, template, templates } from "../lib/templates";
const made = (id: string, v: Record<string, number>) => Object.fromEntries(buildJob(template(id)!, v)!.map((l) => [l.g ?? l.name, l.qty]));
describe("price guide", () => {
  it("has one of each id", () => expect(new Set(guides.map((g) => g.id)).size).toBe(guides.length));
  it("finds every material by its own name", () => expect(guides.filter((g) => { const f = typicalFor({ id: "x", name: g.name, qty: 1, unit: g.unit }); return f?.id !== g.id; }).map((g) => g.id)).toEqual([]));
  it.each<[string, string | null]>([["18mm osb", "osb"], ["11mm osb", null], ["6x2 joists", "timber150"], ["47 x 200 timber", "timber200"], ["47x100 C24", "timber"], ["47x50 timber", null], ["moisture resistant plasterboard", "mrboard"], ["2.5mm twin and earth", "tne25"], ["1.5mm twin and earth 100m", "tne15"], ["6mm twin and earth", null], ["fence panels 6x6", "lappanel"], ["closeboard panels", "closeboard"], ["block paving", "blockpaving"], ["paving slabs", "slabs"], ["sandstone paving", null], ["roof tiles", "rooftile"], ["wall tiles", "walltile"], ["tile adhesive", "tileadhesive"], ["plasterboard adhesive", "drywall"], ["loft roll 200mm", "loft200"], ["22mm copper pipe", null], ["15mm copper pipe", "copper15"], ["gravel boards", "gravelboard"], ["postcrete", "postmix"], ["post mix", "postmix"], ["wood screws", "screws"], ["plasterboard screws", null], ["wall ties", null], ["bonding plaster", "bonding"], ["oak sleepers", null], ["steel lintel", null], ["drill", null], ["6 yard skip", "skip6"], ["skip hire", "skip4"], ["ridge tiles", "ridge"], ["dry ridge kit", "dryridge"], ["timber gravel boards", "timberboard"], ["damp proof membrane", "dpm"], ["damp proof course", null], ["loft boards", "loftboard"], ["loft insulation", "loft100"], ["garden gate", "gate"], ["skip", "skip4"]])("search: %s", (q, id) => expect(guideFor(q)?.id ?? null).toBe(id));
});
describe("ready-made jobs", () => {
  it("only uses guide prices sold by the same unit", () => templates.forEach((t) => buildJob(t, starts(t), t.extras.map((e) => e.key))!.forEach((l) => { expect(l.qty).toBeGreaterThan(0); if (l.g) { expect(guide(l.g)).toBeTruthy(); expect(typicalFor({ ...l, id: "x" })?.id, `${t.id} ${l.name}`).toBe(l.g); } })));
  // Worked by hand.
  it("patio 5 x 4", () => expect(made("patio", { l: 5, w: 4 })).toEqual({ slabs: 22, mot: 6, sharp: 2, cement: 10 }));
  it("garden wall 6 x 1, one brick", () => expect(made("garden-wall", { l: 6, h: 1, t: 120 })).toEqual({ facing: 792, cement: 5, building: 1 }));
  it("shed base", () => { expect(made("shed-base", { l: 3, w: 2.4 })).toEqual({ Concrete: 0.8, mot: 2 }); expect(made("shed-base", { l: 3, w: 2.4, con: 150, sub: 0, spare: 0 })).toEqual({ Concrete: 1.1 }); });
  it("drive 8 x 4", () => expect(made("driveway", { l: 8, w: 4 })).toEqual({ blockpaving: 34.6, mot: 14, sharp: 3, edging: 27, kilnsand: 4 }));
  it("stud wall 4 x 2.4", () => expect(made("stud-wall", { l: 4, h: 2.4 })).toEqual({ cls: 16, board: 8, plaster: 2, "Drywall screws, 38mm, box of 1,000": 1 }));
  it("room 4 x 3.5 x 2.4", () => expect(made("board-and-skim", { l: 4, w: 3.5, h: 2.4 })).toMatchObject({ board: 20, plaster: 5 }));
  it("fence 11m", () => expect(made("fence", { l: 11, t: 0 })).toEqual({ closeboard: 7, concretepost: 8, gravelboard: 7, postmix: 16 }));
  it("lawn 8 x 5", () => expect(made("lawn", { l: 8, w: 5 })).toEqual({ turf: 42, topsoil: 4 }));
  it("decking 4.8 x 3.6", () => expect(made("decking", { l: 4.8, w: 3.6 })).toEqual({ decking: 43, timber150: 60, "Decking screws, pack of 100": 8 }));
  it("tiling 4 x 2.4", () => expect(made("tile-wall", { l: 4, h: 2.4 })).toEqual({ walltile: 10.6, tileadhesive: 3, grout: 2 }));
  it("roof 8 x 4.5 both sides", () => expect(made("roof", { l: 8, w: 4.5, t: 2 })).toEqual({ rooftile: 756, batten: 53, membrane: 2 }));
  it("changes with the assumptions", () => { expect(made("patio", { l: 5, w: 4, sub: 150, bed: 50, spare: 5, mix: 10 })).toEqual({ slabs: 21, mot: 9, sharp: 3, cement: 10 }); expect(made("fence", { l: 11, t: 1, mix: 1 })).toMatchObject({ lappanel: 7, postmix: 8 }); expect(made("stud-wall", { l: 4, h: 2.4, gap: 600, sides: 1 })).toMatchObject({ cls: 13, board: 4, plaster: 1 }); });
  it("works extras out from the sizes", () => {
    const x = (id: string, v: Record<string, number>, ...e: string[]) => buildJob(template(id)!, v, e)!.slice(-e.length).map((l) => l.qty);
    expect(x("patio", { l: 5, w: 4 }, "joint", "edge", "weed", "skip")).toEqual([2, 20, 22, 1]); // 20m² x 180mm x 1.3 = 4.7m³, so one 8 yard skip
    expect(buildJob(template("patio")!, {}, ["skip"])!.at(-1)!.g).toBe("skip8");
    expect(buildJob(template("shed-base")!, {}, ["skip"])!.at(-1)).toMatchObject({ g: "skip4", qty: 1 });
    expect(x("shed-base", { l: 3, w: 2.4 }, "edge", "dpm", "mesh")).toEqual([6, 1, 8.3]);
    expect(x("garden-wall", { l: 6 }, "foot", "cope", "dpc")).toEqual([0.8, 11, 1]);
    expect(x("loft", { board: 16 }, "boards", "legs")).toEqual([16.8, 5]);
    expect(x("decking", { l: 4.8, w: 3.6 }, "post", "mix", "hang")).toEqual([5, 20, 26]);
    expect(x("roof", { l: 8, w: 4.5, t: 2 }, "ridge", "dry", "verge")).toEqual([18, 2, 54]);
  });
  it("prices concrete by the m³", () => { expect(typicalCost({ id: "a", name: "Concrete", qty: 0.8, unit: "m³" })).toEqual({ low: 145, high: 190 }); expect(typicalCost({ id: "a", name: "Concrete", qty: 6, unit: "m³" })).toEqual({ low: 755, high: 935 }); });
  it("will not divide by nothing", () => expect([buildJob(template("stud-wall")!, { gap: 0 }), buildJob(template("tile-wall")!, { ac: 0 }), buildJob(template("lawn")!, { bag: 0 })]).toEqual([null, null, null]));
  it("waits for sensible sizes", () => expect([buildJob(template("patio")!, { l: null, w: 4 }), buildJob(template("patio")!, { l: -1, w: 4 }), buildJob(template("patio")!, { l: 9999, w: 4 })]).toEqual([null, null, null]));
  it("keeps the exact guide in a shared link", () => { const j = { ...newJob("x"), items: [{ id: "a", name: "Slabs I like", qty: 4, unit: "m²", g: "slabs" }] }; expect(unpackList(packList(j))!.items[0]).toMatchObject({ g: "slabs" }); });
});
