/** Stores we link to. A link opens the store's own search, so nothing is copied from them. */
const stores: { name: string; search: string }[] = [
  { name: "B&Q", search: "https://www.diy.com/search?term=" },
  { name: "Screwfix", search: "https://www.screwfix.com/search?search=" },
  { name: "Toolstation", search: "https://www.toolstation.com/search?q=" },
  { name: "Wickes", search: "https://www.wickes.co.uk/search?text=" },
  { name: "Travis Perkins", search: "https://www.travisperkins.co.uk/search/?text=" },
  { name: "Bradfords", search: "https://www.bradfords.co.uk/catalogsearch/result/?q=" },
];
export const storeNames = stores.map((s) => s.name);
export const storeLinks = (q: string, except: string[] = []) => {
  const have = new Set(except.map((m) => m.toLowerCase()));
  return stores.filter((s) => !have.has(s.name.toLowerCase())).map((s) => ({ name: s.name, url: s.search + encodeURIComponent(q) }));
};

export const popular = [
  { q: "Cement 25kg", kind: "concrete" }, { q: "Plasterboard 12.5mm", kind: "plasterboard" }, { q: "Red facing bricks", kind: "bricks" },
  { q: "C24 timber 47x100", kind: "timber" }, { q: "Insulation board 50mm", kind: "insulation" },
] as const;
