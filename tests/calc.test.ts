import { describe, expect, it } from "vitest";
import { cost, materials, work, type Kind } from "../lib/calc";
import { firmsNear, orderFor, quoteTotal, typical } from "../lib/concrete";
import { guideFor, guides } from "../lib/guide";
import { mapLink, tidyPostcode } from "../lib/nearby";
const m = (k: Kind) => materials.find((x) => x.kind === k)!;
describe("quantities", () => {
  it("works out common jobs", () => {
    expect(work(m("bricks"), { length: 4, height: 2 }, 0, 0)!.need).toBe(480);
    expect(work(m("bricks"), { length: 4, height: 2 }, 1, 10)!.need).toBe(1056);
    expect(work(m("blocks"), { length: 10, height: 1 }, 0, 0)!.need).toBe(99);
    expect(work(m("plasterboard"), { length: 12, height: 2.4 }, 0, 0)!.need).toBe(10);
    expect(work(m("concrete"), { length: 2, width: 1, depth: 100 }, 0, 0)!.need).toBe(22);
    const sub = work(m("subbase"), { length: 5, width: 4, depth: 100 }, 0, 0)!;
    expect([sub.need, Math.round(sub.tonnes! * 10) / 10]).toEqual([5, 4.2]);
    expect(work(m("paint"), { area: 40, coats: 2 }, 0, 0)!.need).toBe(6.7);
  });
  it("gives nothing for missing or silly numbers", () => {
    expect(work(m("bricks"), { length: 4, height: null }, 0, 0)).toBeNull();
    expect(work(m("bricks"), { length: 0, height: 2 }, 0, 0)).toBeNull();
  });
  it("has a starting example that works for every material", () => materials.forEach((x) => expect(work(x, x.start, 0, x.spare)).not.toBeNull()));
});
describe("typical prices", () => {
  it("prices whole tubs, slabs by area, and leaves gaps where there is no source", () => {
    expect(cost(m("paint"), work(m("paint"), m("paint").start, 0, 0)!, 0)).toMatchObject({ low: 24, high: 32 });
    expect(cost(m("bricks"), { need: 480, area: 8 }, 0)!.low).toBeCloseTo(230.4);
    expect(cost(m("paving"), { need: 100, area: 36 }, 0)!.low).toBeCloseTo(360);
    expect(cost(m("insulation"), { need: 5, area: 2 }, 2)).toBeNull();
    expect(cost(m("concrete"), { need: 5, area: 2 }, 0)).toBeNull();
  });
  it("finds the right guide for a search, or none", () => expect(["Red facing bricks", "engineering bricks", "140mm dense block", "building sand", "sharp sand", "MOT type 1", "Insulation board 50mm", "Cement 25kg", "C24 timber 47x100", "plasterboard screws", "brick slips", "door handle", "reclaimed bricks", "block paving"].map((q) => guideFor(q)?.id ?? null)).toEqual(["facing", "engineering", "dense140", "building", "sharp", "mot", "pir50", "cement", "timber", null, null, null, null, "blockpaving"]));
  it("has a link, a date and a sensible range for every guide", () => guides.forEach((g) => { expect(g.sources.length).toBeGreaterThan(0); for (const s of g.sources) { expect(s.url).toMatch(/^https:/); expect(s.checked).toMatch(/2026/); } expect(g.high).toBeGreaterThan(g.low); }));
});
describe("concrete", () => {
  it("orders by the half for a drum and by use on site", () => expect([orderFor("lorry", 3.1), orderFor("lorry", 3), orderFor("site", 3.11)]).toEqual([3.5, 3, 3.2]));
  it("works out typical costs with VAT", () => {
    expect(typical("lorry", 6, "none")).toEqual([755, 935]); // 6 x 105 and 6 x 130, plus VAT
    expect(typical("lorry", 6, "line")).toEqual([1085, 1595]);
    expect(typical("lorry", 0.5, "none")).toEqual([300, 500]);
    expect(typical("site", 0.6, "none")).toBeNull();
  });
  it("adds every charge to a quote", () => expect(quoteTotal({ name: "", way: "lorry", rate: 120, delivery: 60, pump: 300, other: null }, 3.96)).toBe(840));
  it("only lists local firms where they are local", () => expect([firmsNear("BA20 1TN").length > 0, firmsNear("M1").length, firmsNear("B1").length, firmsNear(null).length]).toEqual([true, 0, 0, 0]));
});
describe("near me", () => {
  it("accepts full and part postcodes, however typed", () => expect(["ba201tn", "BA20 1TN", "ba20", "SW1A 1AA", "m1", "hello", "BA20 1"].map(tidyPostcode)).toEqual(["BA20 1TN", "BA20 1TN", "BA20", "SW1A 1AA", "M1", null, null]));
  it("builds a safe map link", () => expect(mapLink("tile shop", "BA20 1TN")).toBe("https://www.google.com/maps/search/?api=1&query=tile+shop+near+BA20+1TN%2C+UK"));
});
