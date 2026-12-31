import type { ComparisonData, Quote } from "./types";

// Made-up figures for the example on the home page. Not real merchants' prices.
const items: [string, string, number, (number | null)[]][] = [
  ["Facing brick, red multi 65mm", "each", 2000, [0.71, 0.66, 0.69]],
  ["Dense concrete block 100mm 7N", "m2", 60, [13.4, 14.1, 12.95]],
  ["PIR insulation board 100mm", "m2", 57.6, [16.2, 14.85, 17.1]],
  ["C24 timber 47 x 200mm treated", "m", 86.4, [6.95, 7.4, 7.2]],
  ["Cement 25kg", "bag", 30, [6.1, 6.45, 6.3]],
  ["Building sand, bulk bag", "bulk bag", 4, [58, 55, null]],
];
const quotes: Quote[] = ["Merchant A", "Merchant B", "Merchant C"].map((supplier, s) => ({
  id: `q${s}`, supplier, vat: "ex", delivery: [35, 0, 45][s], printedTotal: null,
  lines: items.flatMap(([description, unit, qty, prices], i) => prices[s] === null ? [] : [{ id: `l${i}`, description, unit, qty, unitPrice: prices[s], lineTotal: null }]),
}));
export const example: ComparisonData = {
  quotes, hasList: false,
  rows: items.map(([name, unit, , prices], i) => ({
    id: `r${i}`, name, unit, need: null, onList: false, checked: true,
    members: quotes.filter((_, s) => prices[s] !== null).map((q) => ({ quoteId: q.id, lineId: `l${i}`, perUnit: 1, note: "" })),
  })),
};
