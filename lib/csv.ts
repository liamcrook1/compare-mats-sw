import { compare } from "./compare";
import type { ComparisonData } from "./types";

/** Quotes every cell, and stops text from a quote being run as a spreadsheet formula. */
const cell = (v: string | number | null) => typeof v === "number" ? String(v) : `"${(v ?? "").replace(/^(?=[=+\-@\t\r])/, "'").replace(/"/g, '""')}"`;

export function toCsv(data: ComparisonData) {
  const r = compare(data);
  const out: (string | number | null)[][] = [["Item", "Quantity", "Unit", ...data.quotes.flatMap((q) => [`${q.supplier} unit price ex VAT`, `${q.supplier} cost ex VAT`]), "Lowest", "Check"]];
  const add = (rows: typeof r.rows) => rows.forEach((x) => out.push([x.row.name, x.qty, x.row.unit,
    ...data.quotes.flatMap((q) => { const c = x.cells[q.id]; return [c?.unitCost == null ? null : Math.round(c.unitCost * 1e4) / 1e4, c?.cost ?? null]; }),
    x.cheapest.map((id) => data.quotes.find((q) => q.id === id)!.supplier).join(" / "), !x.row.checked || x.spreadWarning ? "Yes" : ""]));
  add(r.rows);
  if (r.best) {
    const foot = (label: string, f: (s: (typeof r.suppliers)[number]) => number | string) => out.push([label, null, null, ...r.suppliers.flatMap((s) => [null, f(s)]), null, null]);
    foot(`Goods (${r.shared.length} items everyone priced)`, (s) => s.shared);
    foot("Delivery", (s) => s.delivery ?? "Not stated");
    foot(r.deliveryCounted ? "Total" : "Total before delivery", (s) => s.total);
  }
  if (r.extras.length) { out.push(["Quoted, but not on your list"]); add(r.extras); }
  return "\ufeff" + out.map((l) => l.map(cell).join(",")).join("\r\n");
}
