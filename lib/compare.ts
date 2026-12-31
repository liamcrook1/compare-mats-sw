import type { ComparisonData, Line, Member, Quote, Row } from "./types";

export const VAT_RATE = 0.2;
export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/** Net cost of one quoted unit. The line total wins because unit prices are often rounded. */
export function effectiveUnitPrice(l: Line): number | null {
  if (l.lineTotal !== null && l.qty) return l.lineTotal / l.qty;
  return l.unitPrice;
}

/** True when quantity x unit price does not agree with the printed line total. */
export function lineDoesNotAdd(l: Line): boolean {
  if (l.qty === null || l.unitPrice === null || l.lineTotal === null) return false;
  const gap = Math.abs(l.qty * l.unitPrice - l.lineTotal);
  return gap > Math.max(0.05, Math.abs(l.lineTotal) * 0.01, l.qty * 0.0051);
}

/** Difference between the lines we read and the goods total printed on the quote. */
export function totalGap(q: Quote): number | null {
  if (q.printedTotal === null) return null;
  let sum = 0;
  for (const l of q.lines) {
    const t = l.lineTotal ?? (l.qty !== null && l.unitPrice !== null ? l.qty * l.unitPrice : null);
    if (t === null) return null;
    sum += t;
  }
  const gap = round2(sum - q.printedTotal);
  return Math.abs(gap) > 0.05 ? gap : 0;
}

const exVat = (q: Quote) => (q.vat === "inc" ? 1 / (1 + VAT_RATE) : 1);

export type Cell = {
  quoteId: string;
  line: Line;
  note: string;
  perUnit: number;
  /** Per comparison unit, ex VAT. null when the quote gave no price. */
  unitCost: number | null;
  /** Quoted quantity in comparison units. */
  qty: number | null;
  /** Cost of the quantity wanted, ex VAT. */
  cost: number | null;
};
export type ResultRow = {
  row: Row;
  qty: number;
  cells: Record<string, Cell | undefined>;
  cheapest: string[];
  qtyDiffers: boolean;
  spreadWarning: boolean;
};
export type SupplierTotal = {
  quote: Quote; priced: number; shared: number; delivery: number | null; total: number;
};
export type Result = {
  rows: ResultRow[];
  extras: ResultRow[];
  shared: ResultRow[];
  suppliers: SupplierTotal[];
  best: SupplierTotal | null;
  /** False when any quote leaves delivery out. Totals then cover goods only, for everyone. */
  deliveryCounted: boolean;
  /** Suppliers sharing the lowest total. More than one means a tie. */
  bestIds: string[];
  split: { total: number; saving: number; picks: Record<string, string>; quoteIds: string[] } | null;
};

function buildRow(row: Row, quotes: Quote[]): ResultRow {
  const cells: ResultRow["cells"] = {};
  const byId = new Map(quotes.map((q) => [q.id, q]));
  for (const m of row.members) {
    const q = byId.get(m.quoteId);
    const line = q?.lines.find((l) => l.id === m.lineId);
    if (!q || !line) continue;
    const eff = effectiveUnitPrice(line);
    cells[q.id] = {
      quoteId: q.id, line, note: m.note, perUnit: m.perUnit,
      unitCost: eff === null ? null : (eff * exVat(q)) / m.perUnit,
      qty: line.qty === null ? null : line.qty * m.perUnit,
      cost: null,
    };
  }
  const list = Object.values(cells).filter((c): c is Cell => !!c);
  const qtys = list.map((c) => c.qty).filter((n): n is number => n !== null && n > 0);
  const qty = row.need ?? (qtys.length ? Math.max(...qtys) : 1);
  for (const c of list) c.cost = c.unitCost === null ? null : round2(c.unitCost * qty);
  const costs = list.filter((c) => c.cost !== null);
  const low = costs.length ? Math.min(...costs.map((c) => c.cost!)) : 0;
  const high = costs.length ? Math.max(...costs.map((c) => c.cost!)) : 0;
  return {
    row, qty, cells,
    cheapest: costs.length > 1 ? costs.filter((c) => c.cost === low).map((c) => c.quoteId) : [],
    qtyDiffers: qtys.some((n) => Math.abs(n - qty) > qty * 0.01),
    // A threefold gap on the same product nearly always means a unit was misread.
    spreadWarning: costs.length > 1 && (low <= 0 || high / low > 3),
  };
}

export function compare(data: ComparisonData): Result {
  const { quotes } = data;
  const all = data.rows.map((r) => buildRow(r, quotes));
  const rows = data.hasList ? all.filter((r) => r.row.onList) : all;
  const extras = data.hasList ? all.filter((r) => !r.row.onList) : [];
  const priced = (r: ResultRow, id: string) => r.cells[id]?.cost ?? null;
  const shared = rows.filter((r) => quotes.every((q) => priced(r, q.id) !== null));

  const deliveryOf = (q: Quote) => (q.delivery === null ? null : round2(q.delivery * exVat(q)));
  const deliveryCounted = quotes.every((q) => q.delivery !== null);
  const charge = (q: Quote) => (deliveryCounted ? deliveryOf(q) ?? 0 : 0);
  const suppliers = quotes.map((quote) => {
    const delivery = deliveryOf(quote);
    const goods = shared.reduce((s, r) => s + priced(r, quote.id)!, 0);
    return {
      quote, delivery, shared: round2(goods),
      priced: rows.filter((r) => priced(r, quote.id) !== null).length,
      total: round2(goods + charge(quote)),
    };
  });

  let best: SupplierTotal | null = null;
  let bestIds: string[] = [];
  let split: Result["split"] = null;
  if (shared.length && quotes.length > 1) {
    best = suppliers.reduce((a, b) => (b.total < a.total ? b : a));
    bestIds = suppliers.filter((s) => s.total === best!.total).map((s) => s.quote.id);
    // Try every combination of suppliers so extra delivery charges are weighed properly.
    for (let mask = 1; mask < 1 << quotes.length; mask++) {
      const used = quotes.filter((_, i) => mask & (1 << i));
      if (used.length < 2) continue;
      const picks: Record<string, string> = {};
      let total = 0;
      for (const r of shared) {
        const pick = used.reduce((a, b) => (priced(r, b.id)! < priced(r, a.id)! ? b : a));
        picks[r.row.id] = pick.id;
        total += priced(r, pick.id)!;
      }
      const chosen = new Set(Object.values(picks));
      if (chosen.size < 2) continue;
      for (const q of used) if (chosen.has(q.id)) total += charge(q);
      total = round2(total);
      if (total < best.total && (!split || total < split.total))
        split = { total, saving: round2(best.total - total), picks, quoteIds: [...chosen] };
    }
  }
  return { rows, extras, shared, suppliers, best, bestIds, deliveryCounted, split };
}

export type MatchGroup = {
  name: string; unit: string; sure: boolean;
  items: { id: string; per_unit: number; note: string }[];
};

/**
 * Turns the AI's matching into rows, without trusting it: every line is used exactly once,
 * no supplier appears twice in a row, and anything it missed gets a row of its own.
 */
export function buildRows(quotes: Quote[], need: Line[], groups: MatchGroup[], refs: Map<string, { quoteId: string | null; lineId: string }>): Row[] {
  const used = new Set<string>();
  const rows: Row[] = [];
  const lineOf = (r: { quoteId: string | null; lineId: string }) =>
    (r.quoteId === null ? need : quotes.find((q) => q.id === r.quoteId)!.lines).find((l) => l.id === r.lineId)!;
  const add = (name: string, unit: string, sure: boolean, items: MatchGroup["items"]) => {
    const members: Member[] = [];
    let needQty: number | null = null, onList = false, ok = sure;
    for (const it of items) {
      const ref = refs.get(it.id);
      if (!ref || used.has(it.id)) continue;
      const valid = Number.isFinite(it.per_unit) && it.per_unit > 0;
      if (!valid) ok = false;
      const perUnit = valid ? it.per_unit : 1;
      if (ref.quoteId === null) {
        if (onList) continue;
        onList = true;
        const q = lineOf(ref).qty;
        needQty = q ? q * perUnit : null;
      } else {
        if (members.some((m) => m.quoteId === ref.quoteId)) continue;
        members.push({ quoteId: ref.quoteId, lineId: ref.lineId, perUnit, note: it.note.slice(0, 200) });
      }
      used.add(it.id);
    }
    if (!members.length && !onList) return;
    rows.push({ id: `r${rows.length + 1}`, name: name.slice(0, 400), unit: unit.slice(0, 40), need: needQty, onList, checked: ok || members.length < 2, members });
  };
  for (const g of groups) add(g.name, g.unit, g.sure, g.items);
  for (const [refId, ref] of refs) {
    if (used.has(refId)) continue;
    const l = lineOf(ref);
    add(l.description, l.unit, true, [{ id: refId, per_unit: 1, note: "" }]);
  }
  return rows;
}

/** Takes one supplier's line out of a row and gives it a row of its own. */
export function splitOut(data: ComparisonData, rowId: string, quoteId: string): ComparisonData {
  const row = data.rows.find((r) => r.id === rowId);
  const member = row?.members.find((m) => m.quoteId === quoteId);
  if (!row || !member || (row.members.length < 2 && !row.onList)) return data;
  const line = data.quotes.find((q) => q.id === quoteId)?.lines.find((l) => l.id === member.lineId);
  if (!line) return data;
  const next = Math.max(...data.rows.map((r) => Number(r.id.slice(1)) || 0)) + 1;
  const rows = data.rows.flatMap((r) => r.id !== rowId ? [r] : [
    { ...r, members: r.members.filter((m) => m !== member) },
    { id: `r${next}`, name: line.description, unit: line.unit, need: null, onList: false, checked: true, members: [{ ...member, perUnit: 1, note: "" }] },
  ]);
  return { ...data, rows };
}
