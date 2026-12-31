import { describe, expect, it } from "vitest";
import { compare } from "../lib/compare";
import { guide } from "../lib/guide";
import { itemText, newJob, packList, parseLine, toComparison, typicalFor, typicalTotal, unpackList, verdict, type Item, type Job } from "../lib/joblist";
const item = (name: string, qty: number | null, unit = ""): Item => ({ id: name, name, qty, unit });
describe("reading a list", () => {
  it.each<[string, string, number | null, string]>([
    ["500 red facing bricks", "red facing bricks", 500, ""], ["1,200 bricks", "bricks", 1200, ""], ["- 10 bags cement", "cement", 10, "bag"], ["3 bulk bags of sharp sand", "sharp sand", 3, "bulk bag"],
    ["24 x plasterboard", "plasterboard", 24, ""], ["24x 12.5mm plasterboard", "12.5mm plasterboard", 24, ""], ["plasterboard x 24", "plasterboard", 24, ""], ["Cement, 10 bags", "Cement", 10, "bag"],
    ["100mm blocks", "100mm blocks", null, ""], ["2400 x 1200 plasterboard", "2400 x 1200 plasterboard", null, ""], ["47x100 C24 timber", "47x100 C24 timber", null, ""], ["12 m 47x100 timber", "47x100 timber", 12, "metre"],
    ["40 m2 paving slabs", "paving slabs", 40, "m²"], ["5 lengths 47 x 100 timber", "47 x 100 timber", 5, "length"], ["insulation", "insulation", null, ""], ["MOT type 1 x 4", "MOT type 1", 4, ""], ["6 MOT type 1", "MOT type 1", 6, ""],
  ])("%s", (raw, name, qty, unit) => expect(parseLine(raw)).toEqual({ name, qty, unit }));
  it("skips blank and number-only lines", () => expect([parseLine("  "), parseLine("123")]).toEqual([null, null]));
  it("writes items back in plain words", () => expect([itemText(item("sand", 2, "bulk bag")), itemText(item("bricks", 500)), itemText(item("cement", 1, "bag")), itemText(item("slabs", 4, "m²"))]).toEqual(["2 bulk bags sand", "500 bricks", "1 bag cement", "4 m² slabs"]));
});
describe("typical cost of a list", () => {
  it("only prices items sold by the same unit", () => expect([item("facing bricks", 5), item("sharp sand", 5, "bag"), item("sharp sand", 5), item("timber 47x100", 5, "length"), item("timber 47x100", 5, "metre"), item("paving slabs", 5), item("plasterboard", 5, "sheet")].map((i) => typicalFor(i)?.id ?? null)).toEqual(["facing", "sharpbag", "sharp", null, "timber", null, "board"]));
  it("adds up and says how many it covers", () => expect(typicalTotal([item("plasterboard", 10), item("door", 2), item("cement", null)])).toEqual({ low: 100, high: 150, count: 1 }));
  it("puts prices on the same VAT basis before judging", () => {
    const g = guide("board"); // £10 to £15 with VAT
    expect([verdict(13, "ex", g), verdict(13, "inc", g), verdict(12.5, "ex", g), verdict(8, "ex", g)]).toEqual(["above", "typical", "typical", "below"]);
    const u = guide("paint"); // £24 to £32, VAT not stated
    expect([verdict(31, "ex", u), verdict(33, "ex", u), verdict(21, "ex", u), verdict(19, "ex", u)]).toEqual(["typical", "above", "typical", "below"]);
  });
});
describe("comparing and sharing", () => {
  const job: Job = { ...newJob("Job é"), items: [item("bricks", 100), item("cement", 2)], shops: [{ id: "a", name: "A", vat: "ex", delivery: 0, prices: { bricks: 1, cement: 5 } }, { id: "b", name: "", vat: "inc", delivery: 0, prices: { bricks: 0.9, cement: 9 } }] };
  it("uses the same sums as uploaded quotes", () => { const d = toComparison(job)!; expect(d.quotes[1].supplier).toBe("Merchant 2"); const r = compare(d); expect(r.best!.total).toBeCloseTo(90); expect(r.bestIds).toEqual(["b"]); });
  it("needs two priced merchants", () => expect(toComparison({ ...job, shops: job.shops.slice(0, 1) })).toBeNull());
  it("shares items but never prices", () => { const link = packList(job), back = unpackList(link)!; expect(back.title).toBe("Job é"); expect(back.items.map((i) => [i.name, i.qty])).toEqual([["bricks", 100], ["cement", 2]]); expect(back.shops).toEqual([]); });
  it("ignores broken links", () => expect([unpackList("rubbish!"), unpackList(""), unpackList(btoa("{}"))]).toEqual([null, null, null]));
});
