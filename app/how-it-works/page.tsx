import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/config";
import { hasAccounts } from "@/lib/env";
import { websiteMerchants } from "@/lib/prices";
export const metadata: Metadata = { title: "How it works" };
export default async function Page() {
  const priced = hasAccounts() && (await websiteMerchants().catch(() => [])).length > 0;
  return <div className="prose page">
    <h1>How it works</h1>
    <p>{site.name} compares three kinds of price: quotes you upload, trade price lists you save, and website prices supplied by merchants who take part.</p>
    {!hasAccounts() && <p className="msg">You can search for a material now. Comparing quotes, trade prices and asking merchants open with accounts, which are coming soon.</p>}
    <h2>Finding one item quickly</h2>
    <p>Search for what you need. You will see prices from merchants who share them with us and, once you log in, your own trade prices. For everyone else there is a link that opens the same search on their site.</p>
    <p>For heavier materials like bricks and blocks, where stock depends on the branch, “Ask merchants” writes one message to all the branches you use.</p>
    <h2>Getting quotes that compare well</h2>
    <p>Send every merchant the same list, with sizes, grades and quantities. Ask each one to show delivery separately and say whether prices include VAT.</p>
    <h2>Adding them</h2>
    <p>You can add a PDF, a photo or pasted text for each merchant. If a paper quote runs to several pages, add the first photo and then use “Add another page”. Your own materials list is optional. Add it and you will also see which items were missed.</p>
    <h2>Trade prices and discounts</h2>
    <p>What you pay depends on your trade, how much you buy and your account. Save the price lists your merchants send you, or enter the discount you get. Only you can see them.</p>
    <p>A discount taken off a website price is an estimate, because merchants may work yours out from a different list price. Your own price list or a quote is more reliable.</p>
    <h2>Website prices</h2>
    {!priced && <p>We are asking stores to share their prices with us. Until they do, we link you to their own search.</p>}
    <p>When a store does share prices, they come from its official product feed and are refreshed daily. Prices can change in between, and may differ at your branch. “In stock online” is what the merchant last told us, not a check of your local branch. We may earn a commission if you buy through a link to a merchant. It never changes the price or the order of results.</p>
    <h2>Checking the reading</h2>
    <p>An AI reads the quotes, and it can make mistakes. You see every line before comparing, and anything that does not add up is highlighted. If two items may not be the same product, the result asks you to check them.</p>
    <h2>How the totals are worked out</h2>
    <p>Prices are shown without VAT and converted to the same unit. When merchants quoted different quantities, all of them are priced for the quantity on your list or, without a list, the largest one quoted. Totals only count items that every merchant priced, so nobody looks cheap by leaving something out. For the same reason, if one quote does not state its delivery charge, delivery is left out for everyone.</p>
    <p>Check the final price, stock and delivery date with the merchant before you order.</p>
    <Link className="btn" href={hasAccounts() ? "/app/new" : "/prices"}>{hasAccounts() ? "Compare my quotes" : "Find a material"}</Link>
  </div>;
}
