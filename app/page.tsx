import Link from "next/link";
import { connection } from "next/server";
import { Sheet } from "@/components/Sheet";
import { site } from "@/lib/config";
import { hasAccounts } from "@/lib/env";
import { example } from "@/lib/example";
import { websiteMerchants } from "@/lib/prices";

export default async function Home({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const { notice } = await searchParams;
  // Only promise "cheapest" once at least one store's prices are connected.
  await connection();
  const priced = hasAccounts() && (await websiteMerchants().catch(() => [])).length > 0;
  return <>
    <section className="hero"><div className="wrap">
      {notice === "deleted" && <p className="msg" style={{ color: "var(--ink)" }}>Your account and saved comparisons have been deleted.</p>}
      <h1>{priced ? "Find where your materials are cheapest" : "Compare building materials in one place"}</h1>
      <p>Search for one item, or compare whole quotes line by line.</p>
      <form className="search" action="/prices" role="search"><label className="sr" htmlFor="q">What do you need?</label><input id="q" name="q" type="search" maxLength={100} placeholder="Red facing bricks" required /><button className="btn marker">Find it</button></form>
      <p style={{ margin: 0 }}><Link href="/app/new">Got quotes already? Compare them</Link></p>
    </div></section>
    <div className="wrap demo"><h2 className="sr">Example of a quote comparison</h2><Sheet data={example} /><p className="soft small" style={{ marginTop: ".6rem" }}>An example with made-up prices.</p></div>
    <section className="section"><div className="wrap">
      <h2>From a pile of quotes to an order</h2>
      <ol className="steps">
        <li><h3>Add your quotes</h3><p>Upload PDFs, take photos of paper quotes, or paste the text from an email. Up to {site.maxQuotes} merchants at a time.</p></li>
        <li><h3>Check what was read</h3><p>Every line is laid out for you to look over and correct before anything is compared.</p></li>
        <li><h3>Order from the right place</h3><p>See the cheapest merchant overall, and whether splitting the order beats the extra delivery.</p></li>
      </ol>
    </div></section>
    <section className="section white"><div className="wrap">
      <h2>The things that make quotes hard to compare</h2>
      <ul className="checks">
        <li><strong>VAT.</strong> If one quote includes VAT and another does not, both are put on the same footing.</li>
        <li><strong>Units.</strong> Boards by the sheet are compared with boards by the square metre.</li>
        <li><strong>Missing items.</strong> Paste your materials list and see what a merchant left off.</li>
        <li><strong>Trade terms.</strong> Save your own price lists and discounts, and compare on what you actually pay.</li>
        <li><strong>Delivery.</strong> Charges count towards the totals once every quote states one.</li>
      </ul>
      <Link className="btn" href="/signup">Create a free account</Link>
    </div></section>
  </>;
}
