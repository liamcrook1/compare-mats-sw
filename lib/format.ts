export const gbp = (n: number) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(n);
/** Small unit costs need more than two decimals, e.g. a brick at 62.25p. */
export const gbpUnit = (n: number) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: Math.abs(n) < 10 ? 3 : 2 }).format(n);
export const num = (n: number) => new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 }).format(n);
export const isEach = (u: string) => /^(each|ea|no|nr)\.?$/i.test(u);
/** "each" or "per sheet" */
export const per = (u: string) => (isEach(u) ? "each" : `per ${u}`);
export const day = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });
export const andList = (a: string[]) => new Intl.ListFormat("en-GB").format(a);
