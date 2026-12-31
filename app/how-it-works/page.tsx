import type { Metadata } from "next";
import Link from "next/link";
import { StepArt } from "@/components/Pictures";
import { Sheet } from "@/components/Sheet";
import { example } from "@/lib/example";
import { hasAccounts, hasAi } from "@/lib/env";
import { websiteMerchants } from "@/lib/prices";
export const metadata: Metadata = { title: "How it works" };
export default async function Page() {
  const open = hasAccounts(), reads = open && hasAi();
  const priced = hasAccounts() && (await websiteMerchants().catch(() => [])).length > 0;
  return <><div className="wrap page">
    <h1>How it works</h1>
    {open && !reads && <p className="msg">Prices, quantities, job lists and suppliers near you work now, and you can save your trade prices with a free account. Uploading quotes is coming soon. Until then, type them into a <Link href="/list">job list</Link> to compare them.</p>}
    {!open && <p className="msg">Quantities, job lists, store searches and suppliers near you work now. Reading uploaded quotes and saving trade price lists open with accounts, which are coming soon.</p>}
    <ol className="steps">{([["Add your quotes", "A PDF, photo or pasted text from each merchant."], ["We line them up", "Same units, same VAT basis. You check every line first."], ["Order the best", "One merchant, or a split if that saves more."]] as const).map(([t, d], i) => <li key={t}><StepArt n={(i + 1) as 1 | 2 | 3} /><h2>{t}</h2><p>{d}</p></li>)}</ol>
  </div>
  <section className="section tint"><div className="wrap"><h2>What you get</h2><p className="lead">An example with made-up prices.</p><Sheet data={example} /></div></section>
  <section className="section"><div className="prose qa"><h2>The detail</h2>
    <details><summary>How are the totals worked out?</summary><p>Prices are shown without VAT and converted to the same unit. When merchants quoted different quantities, all are priced for the quantity on your list or, without a list, the largest one quoted. Totals only count items every merchant priced, so nobody looks cheap by leaving something out. If one quote does not state its delivery charge, delivery is left out for everyone.</p></details>
    <details><summary>Can the reading get things wrong?</summary><p>Yes. An AI reads the quotes, so you see every line before comparing and anything that does not add up is highlighted. If two items may not be the same product, you are asked to check. Confirm price, stock and delivery with the merchant before you order.</p></details>
    <details><summary>How do I get quotes that compare well?</summary><p>Send every merchant the same list, with sizes, grades and quantities. Ask for delivery separately and whether VAT is included. If you add your own list too, you will see which items were missed.</p></details>
    <details><summary>How do trade prices and discounts work?</summary><p>Save the price lists your merchants send you, or enter the discount you get. Only you can see them. A discount taken off a website price is an estimate, because merchants may work yours out from a different list price.</p></details>
    <details><summary>Where do prices come from?</summary><p>Typical prices are from published guides and price lists, with the source and date shown. They are there to help you judge a quote, not replace one. {!priced && "We are asking stores to share their prices. Until they do, we link you to their own search. "}When a store takes part, prices come from its official product feed and are refreshed daily. “In stock online” is what the store last told us, not a check of your branch. We may earn a commission through some links. It never changes the price or the order of results.</p></details>
    <p style={{ marginTop: "2rem" }}><Link className="btn" href={reads ? "/app/new" : "/list"}>{reads ? "Compare my quotes" : "Start a job list"}</Link></p>
  </div></section></>;
}
