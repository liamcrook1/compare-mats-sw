// The settings you are most likely to change. Everything here is shown on the site.
export const site = {
  name: "Compare Mats",
  // The business behind the site. Shown in the footer, privacy page and terms.
  // Leave empty until decided: the pages show a clear "to be added" note instead.
  businessName: "Compare Mats",
  businessAddress: "",
  contactEmail: "liamcrookcontracts@gmail.com",

  // Shown on the pricing page. The amounts actually charged are the ones set in Stripe,
  // so keep the two the same.
  proPriceLabel: "£8.99",
  premiumPriceLabel: "£14.99",

  free: { comparisons: 3, reads: 15 },
  pro: { comparisons: 20, reads: 100 },
  premium: { comparisons: 40, reads: 150 },

  maxQuotes: 6,
  maxLinesPerQuote: 250,
};
