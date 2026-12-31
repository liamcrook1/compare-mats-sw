export type Discount = { merchant: string; category: string; percent: number };
/** A discount on a category beats the merchant's general one. They never stack. */
export function discountFor(ds: Discount[], merchant: string, category: string): number {
  const mine = ds.filter((d) => d.merchant === merchant);
  return Number((mine.find((d) => d.category && d.category === category) ?? mine.find((d) => !d.category))?.percent ?? 0);
}
export const lessDiscount = (price: number, percent: number) => Math.round(price * (1 - percent / 100) * 1e4) / 1e4;
