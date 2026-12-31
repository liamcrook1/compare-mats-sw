import Link from "next/link";
import { connection } from "next/server";
import { Calculator } from "@/components/Calculator";
import { MiniCompare } from "@/components/MiniCompare";
import { NearMe } from "@/components/NearMe";
import { StepArt, Yard } from "@/components/Pictures";
import { site } from "@/lib/config";
import { hasAccounts } from "@/lib/env";
import { websiteMerchants } from "@/lib/prices";

export default async function Home({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const { notice } = await searchParams;
  await connection();
  const open = hasAccounts();
  const priced = open && (await websiteMerchants().catch(() => [])).length > 0;
  return <>
    <section className="hero"><div className="wrap herogrid"><div>
      {notice === "deleted" && <p className="msg">Your account and saved comparisons have been deleted.</p>}
      <h1>Know what to buy and where to buy it</h1>
      <p className="lead">See how much you need, what it should cost and who sells it near you.</p>
      <form className="search" action="/prices" role="search"><label className="sr" htmlFor="q">Search for a material</label><input id="q" name="q" type="search" maxLength={100} placeholder="Search for a material" required /><button className="btn">Search</button></form>
      <p className="under"><a href="#calculator">Work out how much I need</a><a href="#near-you">Find suppliers near me</a></p>
    </div><Yard /></div></section>

    <section className="section tint" id="calculator"><div className="wrap"><h2>How much do I need, and what will it cost?</h2><Calculator /></div></section>

    <section className="section" id="near-you"><div className="wrap"><h2>Suppliers near you</h2><p className="lead">Heavy materials are often best bought local, and stone can come straight from the quarry.</p><NearMe /></div></section>

    <section className="section tint"><div className="wrap split"><div>
      <h2>In the trade? Compare whole quotes</h2>
      <p className="lead">Upload what your merchants sent. See the cheapest on every line, with units and VAT sorted.</p>
      {open ? <p className="rowline"><Link className="btn" href="/signup">Join free</Link><Link href="/how-it-works">See how it works</Link></p> : <p className="rowline"><span className="tag">Coming soon</span><Link href="/how-it-works">See how it works</Link></p>}
      </div><div className="card"><MiniCompare /><p className="soft small" style={{ margin: ".75rem 0 0" }}>Made-up prices, to show the idea.</p></div></div>
      <ol className="wrap steps">{([["Add your quotes", "PDF, photo or pasted text."], ["We line them up", "Same units, same VAT basis."], ["Order the best", "Or split it, if that beats delivery."]] as const).map(([t, d], i) => <li key={t}><StepArt n={(i + 1) as 1 | 2 | 3} /><h3>{t}</h3><p>{d}</p></li>)}</ol></section>

    <section className="section"><div className="prose qa"><h2>Good to know</h2>
      <details><summary>{priced ? "Where do the prices come from?" : "Where do the typical prices come from?"}</summary><p>Typical prices come from published guides and price lists. Each one names its source and date. They are not quotes. {priced ? "Store prices come from the stores themselves and are refreshed daily, but check before you buy." : "We are asking stores to supply live prices. Until then, each button opens your search on the store’s own site."}</p></details>
      <details><summary>Can stores pay to be listed first?</summary><p>No. We may earn a commission when you buy through some links. It does not change the order you see or the price you pay.</p></details>
      <details><summary>Will merchants see my trade prices?</summary><p>No. Quotes and price lists you add are private to your account.</p></details>
      <details><summary>Is {site.name} free?</summary><p>Searching, quantities and finding suppliers are free. {open ? <>Quote comparison is free to start, with a paid plan for more. See <Link href="/pricing">pricing</Link>.</> : "Quote comparison will be free to start when it opens, with a paid plan for more."}</p></details>
    </div></section>
  </>;
}
