// The settings you are most likely to change. Everything here is shown on the site.
export const site = {
  name: "Compare Mats SW",
  // The business behind the site. Shown in the footer, privacy page and terms.
  // Leave empty until decided: the pages show a clear "to be added" note instead.
  businessName: "Compare Mats",
  businessAddress: "69 Eliotts Drive, Yeovil",
  contactEmail: "liamcrookcontracts@gmail.com",

  // Shown on the pricing page. The amount actually charged is the one set in Stripe,
  // so keep the two the same.
  proPriceLabel: "£15",

  free: { comparisons: 3, reads: 15 },
  pro: { comparisons: 100, reads: 500 },

  maxQuotes: 6,
  maxLinesPerQuote: 250,
};
