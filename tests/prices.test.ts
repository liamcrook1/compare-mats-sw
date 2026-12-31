import { describe, expect, it } from "vitest";
import { discountFor, lessDiscount } from "../lib/discount";
import { askMessage, mailLink } from "../lib/message";
import { storeLinks } from "../lib/stores";
import { toProduct, toStock } from "../lib/feed-row";
import { guess, toItems, toPrice } from "../lib/sheet-import";

describe("price lists", () => {
  const rows = [["A Merchant Ltd"], [], ["Item code", "Description", "UOM", "List price", "Net price"], ["B1", "Red brick", "per 1000", 900, "£620.00"], ["C1", "Cement 25kg", "bag", 8, 5.5], ["", "Section heading"], ["X", "POA item", "each", "POA", "POA"]];
  it("finds the headings and prefers the net price", () => expect(guess(rows)).toEqual({ header: 2, cols: { name: 1, price: 4, unit: 2, code: 0 } }));
  it("brings prices per thousand down to one and skips what has no price", () => {
    const { items, skipped } = toItems(rows, 2, guess(rows).cols);
    expect(items).toEqual([{ code: "B1", name: "Red brick", unit: "each", price: 0.62 }, { code: "C1", name: "Cement 25kg", unit: "bag", price: 5.5 }]);
    expect(skipped).toBe(2);
  });
  it("reads prices strictly", () => expect([toPrice("1,234.50"), toPrice("4-6"), toPrice(""), toPrice(0)]).toEqual([1234.5, null, null, null]));
});
describe("discounts", () => {
  const d = [{ merchant: "A", category: "", percent: 10 }, { merchant: "A", category: "Timber", percent: 25 }];
  it("uses the category discount first and never stacks", () => expect([discountFor(d, "A", "Timber"), discountFor(d, "A", "Bricks"), discountFor(d, "B", "Timber")]).toEqual([25, 10, 0]));
  it("takes it off the price", () => expect(lessDiscount(20, 25)).toBe(15));
});
describe("feeds", () => {
  const f = { merchant: "A", vat: "inc" as const, url: "" };
  it("reads Awin and Google columns and removes VAT", () => {
    expect(toProduct({ merchant_product_id: "1", product_name: "Board", search_price: "12.00", currency: "GBP", aw_deep_link: "https://x.example/1", ean: "5012345678900" }, f, 0.2)).toMatchObject({ price_ex_vat: 10, ean: "05012345678900" });
    expect(toProduct({ id: "1", title: "Board", price: "12.00 GBP", link: "https://x.example/1" }, f, 0.2)?.price_ex_vat).toBe(10);
  });
  it("reads stock and never guesses", () => {
    expect([{ in_stock: "1" }, { availability: "out_of_stock" }, { stock_quantity: "0" }, { stock_quantity: "7" }, { in_stock: "maybe" }, {}].map((r) => toStock(r as Record<string, string>))).toEqual([true, false, false, true, null, null]);
  });
  it("drops other currencies, missing prices and unsafe links", () => {
    const ok = { id: "1", title: "Board", price: "12.00 GBP", link: "https://x.example/1" };
    expect([{ ...ok, price: "12 EUR" }, { ...ok, price: "" }, { ...ok, link: "javascript:alert(1)" }].map((r) => toProduct(r, f, 0.2))).toEqual([null, null, null]);
  });
});
describe("finder", () => {
  it("links to other stores safely and skips ones already priced", () => {
    const l = storeLinks("4x2 & bolts", ["wickes"]);
    expect(l.some((s) => s.name === "Wickes")).toBe(false);
    expect(l.find((s) => s.name === "B&Q")!.url).toBe("https://www.diy.com/search?term=4x2%20%26%20bolts");
  });
  it("hides merchants from each other and escapes the message", () => {
    const a = { items: "500 bricks & sand", when: "Friday", how: "deliver" as const, postcode: "ba1 1aa", name: "Sam" };
    expect(askMessage(a)).toContain("For delivery to BA1 1AA, needed Friday.");
    expect(mailLink(["a@x.co", "b@x.co"], a)).toMatch(/^mailto:\?bcc=a%40x\.co,b%40x\.co&subject=.*500%20bricks%20%26%20sand/);
  });
});
