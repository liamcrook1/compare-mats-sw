import { compare, round2, VAT_RATE } from "./compare";
import { toComparison, type Job } from "./joblist";
export type Client = { business: string; customer: string; labour: number | null; markup: number | null; materials: number | null; registered: boolean; notes: string };
export const emptyClient: Client = { business: "", customer: "", labour: null, markup: 10, materials: null, registered: false, notes: "" };

/** The best full price found on the list, without VAT. null when no merchant priced everything, as a part price would leave you short. */
export function bestMaterials(job: Job): { cost: number; from: string; delivery: boolean } | null {
  const data = toComparison(job);
  if (!data) return null;
  const r = compare(data);
  if (!r.best || r.shared.length < job.items.filter((i) => i.name.trim()).length) return null;
  return { cost: r.best.total, from: r.best.quote.supplier, delivery: r.deliveryCounted };
}
/** `materials` is the cost without VAT. Someone who is not VAT registered cannot claim it back, so it becomes part of their cost. */
export function clientTotals(c: Client, materials: number) {
  const cost = c.registered ? materials : materials * (1 + VAT_RATE);
  const sell = round2(cost * (1 + (c.markup ?? 0) / 100)), labour = round2(c.labour ?? 0), net = round2(sell + labour);
  const vat = c.registered ? round2(net * VAT_RATE) : 0;
  return { materials: sell, labour, net, vat, total: round2(net + vat), margin: round2(sell - cost) };
}
