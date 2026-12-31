/** The public address. Without a setting, a live build must still never point search engines at a test address. */
export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL
  || (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "")
  || (process.env.NODE_ENV === "production" ? "https://www.comparemats.co.uk" : "http://localhost:3000")).replace(/\/$/, "");
export const hasAccounts = () =>
  !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY && process.env.SUPABASE_SECRET_KEY);
export const hasAi = () => !!process.env.ANTHROPIC_API_KEY;
export const hasPayments = () =>
  !!(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PRICE_ID && process.env.STRIPE_PREMIUM_PRICE_ID && process.env.STRIPE_WEBHOOK_SECRET);
