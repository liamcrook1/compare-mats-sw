import { describe, expect, it } from "vitest";
import { materials, work, type Kind } from "../lib/calc";
import { mapLink, tidyPostcode } from "../lib/nearby";
const m = (k: Kind) => materials.find((x) => x.kind === k)!;
describe("quantities", () => {
  it("works out common jobs", () => {
    expect(work(m("bricks"), { length: 4, height: 2 }, 0, 0)!.need).toBe(480);
    expect(work(m("bricks"), { length: 4, height: 2 }, 1, 10)!.need).toBe(1056);
    expect(work(m("blocks"), { length: 10, height: 1 }, 0, 0)!.need).toBe(99);
    expect(work(m("plasterboard"), { length: 12, height: 2.4 }, 0, 0)!.need).toBe(10);
    expect(work(m("concrete"), { length: 2, width: 1, depth: 100 }, 0, 0)!.need).toBe(22);
    expect(work(m("subbase"), { length: 5, width: 4, depth: 100 }, 0, 0)!.need).toBe(4.2);
    expect(work(m("paint"), { area: 40, coats: 2 }, 0, 0)!.need).toBe(6.7);
  });
  it("gives nothing for missing or silly numbers", () => {
    expect(work(m("bricks"), { length: 4, height: null }, 0, 0)).toBeNull();
    expect(work(m("bricks"), { length: 0, height: 2 }, 0, 0)).toBeNull();
  });
  it("has a starting example that works for every material", () => materials.forEach((x) => expect(work(x, x.start, 0, x.spare)).not.toBeNull()));
});
describe("near me", () => {
  it("accepts full and part postcodes, however typed", () => expect(["ba201tn", "BA20 1TN", "ba20", "SW1A 1AA", "m1", "hello", "BA20 1"].map(tidyPostcode)).toEqual(["BA20 1TN", "BA20 1TN", "BA20", "SW1A 1AA", "M1", null, null]));
  it("builds a safe map link", () => expect(mapLink("tile shop", "BA20 1TN")).toBe("https://www.google.com/maps/search/?api=1&query=tile+shop+near+BA20+1TN%2C+UK"));
});
