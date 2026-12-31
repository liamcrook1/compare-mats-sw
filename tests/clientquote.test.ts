import { describe, expect, it } from "vitest";
import { bestMaterials, clientTotals, emptyClient } from "../lib/clientquote";
import { newJob, packList, unpackList, type Job } from "../lib/joblist";
const job: Job = { ...newJob("Wall"), items: [{ id: "a", name: "bricks", qty: 100, unit: "" }, { id: "b", name: "cement", qty: 2, unit: "bag" }], shops: [{ id: "x", name: "Alpha", vat: "ex", delivery: 20, prices: { a: 1, b: 5 } }, { id: "y", name: "Beta", vat: "ex", delivery: 0, prices: { a: 1.2, b: 5 } }] };
describe("customer quote", () => {
  it("uses the cheapest full price with delivery", () => expect(bestMaterials(job)).toEqual({ cost: 130, from: "Alpha", delivery: true }));
  it("will not use a part price", () => { const j = { ...job, shops: [job.shops[0], { ...job.shops[1], prices: { a: 1.2 } }] }; expect(bestMaterials(j)).toBeNull(); expect(bestMaterials({ ...job, items: [...job.items, { id: "c", name: "door", qty: null, unit: "" }] })).toBeNull(); });
  it("adds VAT for a registered business", () => expect(clientTotals({ ...emptyClient, registered: true, markup: 10, labour: 500 }, 1000)).toEqual({ materials: 1100, labour: 500, net: 1600, vat: 320, total: 1920, margin: 100 }));
  it("counts the VAT paid on materials when not registered", () => expect(clientTotals({ ...emptyClient, markup: 10, labour: 500 }, 1000)).toEqual({ materials: 1320, labour: 500, net: 1820, vat: 0, total: 1820, margin: 120 }));
  it("never puts customer details in a shared link", () => expect(unpackList(packList({ ...job, client: { ...emptyClient, customer: "Mrs Secret" } }))!.client).toBeUndefined());
});
