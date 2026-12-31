/** Checks the shape of a UK postcode, or just its first half, and tidies it. */
export function tidyPostcode(t: string): string | null {
  const s = t.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const m = s.match(/^([A-Z]{1,2}\d[A-Z\d]?)(\d[A-Z]{2})?$/);
  return m ? [m[1], m[2]].filter(Boolean).join(" ") : null;
}
export const suppliers = [
  { name: "Builders’ merchants", find: "builders merchant" }, { name: "DIY stores", find: "DIY store" },
  { name: "Stone quarries", find: "building stone quarry" }, { name: "Timber yards", find: "timber merchant" },
  { name: "Sand and gravel", find: "aggregates supplier" }, { name: "Reclamation yards", find: "reclamation yard" },
  { name: "Tile shops", find: "tile shop" }, { name: "Tool hire", find: "tool hire" },
] as const;
export const mapLink = (find: string, place: string) => `https://www.google.com/maps/search/?${new URLSearchParams({ api: "1", query: `${find} near ${place}, UK` })}`;
