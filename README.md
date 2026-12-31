# Compare Mats

People upload quotes from their builders' merchants, check what was read, and get a line-by-line comparison.

## Putting it live

You need four accounts. Do the steps in this order, and allow about an hour and a half. Each key goes into **Vercel > your project > Settings > Environment Variables**, never into GitHub, chat or email.

### 1. Supabase (logins and saved comparisons)
1. Create a project at supabase.com and pick the London region.
2. Open **SQL Editor**, paste in everything from `supabase/migrations/001_setup.sql` and press **Run**. Then do the same with `002_prices.sql`, then `003_finder.sql`.
3. Under **Authentication > URL Configuration**, set the Site URL to `https://www.comparemats.co.uk` and add the redirect URL `https://www.comparemats.co.uk/**`.
4. Under **Authentication**, set the minimum password length to 10 and leave email confirmation on.
5. Set up your own email sender (SMTP) under **Authentication**. Supabase's built-in one is only for testing, so customers would not receive their sign-up emails. Any email sending service works, and you will add a few records to your domain.
6. Under **Authentication > Emails**, paste in the two branded emails from `supabase/email-templates`.
7. Copy the project URL, publishable key and secret key.

### 2. Anthropic (reading quotes)
Create an API key at platform.claude.com, add credit and **set a monthly spend limit**. This is separate from a Claude subscription and is charged by use.

### 3. Stripe (paid plans)
Do this in **test mode** first, then repeat it in live mode.
1. Create a product called Pro with a monthly price. Copy the price ID, which starts `price_`.
2. Turn on the customer portal and allow cancelling at the end of the billing period.
3. Add a webhook to `https://www.comparemats.co.uk/api/stripe/webhook` with these events: `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`. Copy its signing secret.

### 4. GitHub and Vercel
1. Put these files in your GitHub repository in place of the old ones.
2. Add every name in `.env.example` to Vercel with its value.
3. Redeploy. The domain stays as it is.

### 5. Website prices (do this once the site is live)
The site works without this. "Find a material" shows a store's prices only when that store supplies them through an official feed. For the rest it links to the store's own search.

1. Join **Awin** (awin.com) as a publisher, using your live site address, and apply to the Wickes programme. Its page says a product feed is available. Building Superstore and Professional Building Supplies also list one.
2. Apply to **B&Q** and **MKM** on **impact.com**, **Toolstation** (listed on Rakuten Advertising), **Travis Perkins** on Awin, and **Bradfords** on Adtraction. Ask each one for its product feed.
3. Screwfix says its affiliate programme is closed to new applicants. Ask Screwfix, CRS and any others directly for a price file and written permission to show it. Until then the site just links to them.
4. Tell each one you run a price comparison site, and ask whether prices in the feed include VAT.
5. In Vercel, add each feed to `PRICE_FEEDS`, one line per merchant: `Wickes | inc | https://...`. For Awin, create a CSV feed that includes merchant_product_id, product_name, search_price, currency, aw_deep_link, merchant_category, ean, in_stock and stock_quantity. Feeds from other networks may use different column names, which need a small change in `lib/feed-row.ts`.
6. Set `CRON_SECRET` to a long random password and redeploy. Prices then update every night, and any not refreshed for a week are hidden.

Do not fill this with prices copied from merchants' websites. Travis Perkins' website conditions, for example, do not allow commercial use without written consent.

## Before you open it to the public
- [ ] Fill in the business name, address and contact email in `lib/config.ts`. Until then the privacy and terms pages say they are missing.
- [ ] Prices are £8.99 (Pro) and £14.99 (Premium). To change one, edit `lib/config.ts` **and** the price in Stripe.
- [ ] In Stripe, let customers switch between the two plans in the customer portal.
- [ ] Try at least ten real quotes from different merchants, and check every line.
- [ ] Sign up with a new email address, pay with Stripe's test card, cancel, and reset the password.
- [ ] Have someone qualified check the privacy and terms pages. They are plain starting drafts, not legal advice.
- [ ] Check whether you need to pay the ICO's data protection fee, and whether your Supabase and Vercel plans allow commercial use.

## For a developer
Next.js, Supabase, Stripe and the Claude API. `npm install`, copy `.env.example` to `.env.local`, then `npm run dev`. `npm test` runs the comparison tests.

- `lib/compare.ts` does all the sums. The AI only reads and matches; it never works out a total.
- `lib/ai.ts` holds the reading and matching instructions. `AI_MODEL` overrides the model.
- `lib/config.ts` holds the plan limits.
- `lib/stores.ts` lists the stores the finder links to. Click each link once before launch.
- `lib/feed.ts` imports merchant feeds, and `lib/prices.ts` searches them and the trade lists.
- Uploaded files are not stored. Only the server writes to the database, and row level security limits reads to the owner.
