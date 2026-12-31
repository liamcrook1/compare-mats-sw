import { describe, expect, it } from "vitest";
import { buildRows, compare, lineDoesNotAdd, splitOut, totalGap } from "../lib/compare";
import type { ComparisonData, Line, Quote, Row } from "../lib/types";

const L = (id: string, qty: number | null, unitPrice: number | null, lineTotal: number | null = null, unit = "each"): Line =>
  ({ id, description: id, qty, unit, unitPrice, lineTotal });
const Q = (id: string, lines: Line[], o: Partial<Quote> = {}): Quote =>
  ({ id, supplier: id, vat: "ex", delivery: 0, printedTotal: null, lines, ...o });
const R = (id: string, members: [string, string, number?][], o: Partial<Row> = {}): Row =>
  ({ id, name: id, unit: "each", need: null, onList: false, checked: true, members: members.map(([quoteId, lineId, perUnit = 1]) => ({ quoteId, lineId, perUnit, note: "" })), ...o });
const D = (quotes: Quote[], rows: Row[], hasList = false): ComparisonData => ({ quotes, rows, hasList });

describe("prices", () => {
  it("strips VAT from quotes that include it", () => {
    const r = compare(D([Q("a", [L("x", 1, 120)], { vat: "inc", delivery: 24 }), Q("b", [L("x", 1, 101)])], [R("r1", [["a", "x"], ["b", "x"]])]));
    expect(r.rows[0].cells.a!.cost).toBe(100);
    expect(r.suppliers[0].total).toBe(120);
    expect(r.best!.quote.id).toBe("b");
  });
  it("converts sheets to square metres", () => {
    const r = compare(D([Q("a", [L("x", 10, 28.8)]), Q("b", [L("x", 28.8, 9)])], [R("r1", [["a", "x", 2.88], ["b", "x"]])]));
    expect(r.rows[0].cells.a!.unitCost).toBeCloseTo(10);
    expect(r.rows[0].cells.a!.cost).toBe(288);
    expect(r.rows[0].cells.b!.cost).toBe(259.2);
    expect(r.rows[0].qtyDiffers).toBe(false);
  });
  it("uses the line total when the unit price was rounded", () => {
    const r = compare(D([Q("a", [L("x", 5000, 0.62, 3112.5)]), Q("b", [L("x", 5000, 0.63)])], [R("r1", [["a", "x"], ["b", "x"]])]));
    expect(r.rows[0].cells.a!.cost).toBe(3112.5);
  });
  it("prices different quantities on the same basis and says so", () => {
    const r = compare(D([Q("a", [L("x", 10, 5)]), Q("b", [L("x", 20, 4)])], [R("r1", [["a", "x"], ["b", "x"]])]));
    expect(r.rows[0].qty).toBe(20);
    expect(r.rows[0].cells.a!.cost).toBe(100);
    expect(r.rows[0].qtyDiffers).toBe(true);
  });
  it("flags a threefold gap as a likely unit mistake", () => {
    const r = compare(D([Q("a", [L("x", 1, 5)]), Q("b", [L("x", 1, 50)])], [R("r1", [["a", "x"], ["b", "x"]])]));
    expect(r.rows[0].spreadWarning).toBe(true);
  });
  it("marks ties for both suppliers", () => {
    const r = compare(D([Q("a", [L("x", 1, 5)]), Q("b", [L("x", 1, 5)])], [R("r1", [["a", "x"], ["b", "x"]])]));
    expect(r.rows[0].cheapest).toEqual(["a", "b"]);
    expect(r.bestIds).toEqual(["a", "b"]);
  });
});

describe("totals", () => {
  it("only totals items everyone priced", () => {
    const r = compare(D([Q("a", [L("x", 1, 10), L("y", 1, 500)]), Q("b", [L("x", 1, 12)])], [R("r1", [["a", "x"], ["b", "x"]]), R("r2", [["a", "y"]])]));
    expect(r.best!.quote.id).toBe("a");
    expect(r.best!.total).toBe(10);
    expect(r.suppliers.map((s) => s.priced)).toEqual([2, 1]);
  });
  it("only suggests splitting when it beats the extra delivery", () => {
    const make = (d: number) => compare(D([Q("a", [L("x", 1, 10), L("y", 1, 30)], { delivery: d }), Q("b", [L("x", 1, 20), L("y", 1, 15)], { delivery: d })],
      [R("r1", [["a", "x"], ["b", "x"]]), R("r2", [["a", "y"], ["b", "y"]])]));
    expect(make(40).split).toBeNull();
    const s = make(5);
    expect(s.best!.total).toBe(40);
    expect(s.split).toMatchObject({ total: 35, saving: 5, picks: { r1: "a", r2: "b" } });
  });
  it("ignores delivery for everyone when one quote does not state it", () => {
    const r = compare(D([Q("a", [L("x", 1, 715)], { delivery: 30 }), Q("b", [L("x", 1, 732)], { delivery: null })], [R("r1", [["a", "x"], ["b", "x"]])]));
    expect(r.deliveryCounted).toBe(false);
    expect(r.best!.quote.id).toBe("a");
    expect(r.best!.total).toBe(715);
  });
  it("keeps items that are not on the list out of the totals", () => {
    const r = compare(D([Q("a", [L("x", 1, 10), L("z", 1, 99)]), Q("b", [L("x", 1, 11)])],
      [R("r1", [["a", "x"], ["b", "x"]], { onList: true, need: 3 }), R("r2", [["a", "z"]]), R("r3", [], { onList: true })], true));
    expect(r.rows).toHaveLength(2);
    expect(r.extras).toHaveLength(1);
    expect(r.suppliers[0].total).toBe(30);
  });
  it("has no winner when nothing overlaps", () => {
    const r = compare(D([Q("a", [L("x", 1, 1)]), Q("b", [L("y", 1, 1)])], [R("r1", [["a", "x"]]), R("r2", [["b", "y"]])]));
    expect(r.best).toBeNull();
  });
});

describe("checks on what was read", () => {
  it("spots lines and totals that do not add up", () => {
    expect(lineDoesNotAdd(L("x", 10, 5, 50))).toBe(false);
    expect(lineDoesNotAdd(L("x", 10, 5, 500))).toBe(true);
    expect(totalGap(Q("a", [L("x", 2, 5, 10)], { printedTotal: 10 }))).toBe(0);
    expect(totalGap(Q("a", [L("x", 2, 5, 10)], { printedTotal: 35 }))).toBe(-25);
  });
});

describe("matching", () => {
  const quotes = [Q("a", [L("x", 1, 1), L("y", 1, 1)]), Q("b", [L("x", 1, 1)])];
  const refs = new Map([["N1", { quoteId: null, lineId: "n" }], ["A1", { quoteId: "a", lineId: "x" }], ["A2", { quoteId: "a", lineId: "y" }], ["B1", { quoteId: "b", lineId: "x" }]]);
  const it1 = (id: string, per_unit = 1) => ({ id, per_unit, note: "" });
  it("uses every line once whatever the AI returns", () => {
    const rows = buildRows(quotes, [L("n", 4, null)], [
      { name: "X", unit: "each", sure: true, items: [it1("N1", 2), it1("A1"), it1("A2"), it1("B1"), it1("ZZ")] },
      { name: "dup", unit: "each", sure: true, items: [it1("A1")] },
    ], refs);
    expect(rows).toHaveLength(2);
    expect(rows[0].need).toBe(8);
    expect(rows.flatMap((r) => r.members).map((m) => m.quoteId + m.lineId).sort()).toEqual(["ax", "ay", "bx"]);
  });
  it("asks for a check when the conversion is nonsense", () => {
    const rows = buildRows(quotes, [], [{ name: "X", unit: "m", sure: true, items: [it1("A1", 0), it1("B1")] }], new Map([...refs].slice(1)));
    expect(rows[0].checked).toBe(false);
  });
  it("splits a wrong match into its own row", () => {
    const d = splitOut(D(quotes, [R("r1", [["a", "x"], ["b", "x"]])]), "r1", "b");
    expect(d.rows).toHaveLength(2);
    expect(d.rows[1].members[0].quoteId).toBe("b");
    expect(splitOut(d, "r2", "b")).toBe(d);
  });
});
