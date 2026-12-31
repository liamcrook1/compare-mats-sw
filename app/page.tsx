import Link from "next/link";
import { connection } from "next/server";
import { Calculator } from "@/components/Calculator";
import { MiniCompare } from "@/components/MiniCompare";
import { NearMe } from "@/components/NearMe";
import { Picture, StepArt, Yard } from "@/components/Pictures";
import { site } from "@/lib/config";
import { hasAccounts, hasAi, siteUrl } from "@/lib/env";
import { templates } from "@/lib/templates";
import { websiteMerchants } from "@/lib/prices";

export default async function Home({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const { notice } = await searchParams;
  await connection();
  const open = hasAccounts(), reads = open && hasAi();
  const priced = open && (await websiteMerchants().catch(() => [])).length > 0;
  // Tells search engines the name to show for the site.
  const about = { "@context": "https://schema.org", "@type": "WebSite", name: site.name, alternateName: ["CompareMats", "comparemats.co.uk"], url: `${siteUrl()}/` };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(about).replace(/</g, "\\u003c") }} />
    <section className="hero"><div className="wrap herogrid"><div>
      {notice === "deleted" && <p className="msg">Your account and saved comparisons have been deleted.</p>}
      <h1>Know what to buy and where to buy it</h1>
      <p className="lead">See how much you need, what it should cost and who sells it near you.</p>
      <form className="search" action="/prices" role="search"><label className="sr" htmlFor="q">Search for a material</label><input id="q" name="q" type="search" maxLength={100} placeholder="Search for a material" required /><button className="btn">Search</button></form>
      <p className="under"><a href="#calculator">Work out how much I need</a><Link href="/jobs">Price a common job</Link><a href="#near-you">Find suppliers near me</a></p>
    </div><Yard /></div></section>

    <section className="section tint" id="calculator"><div className="wrap"><h2>How much do I need, and what will it cost?</h2><Calculator /></div></section>

    <section className="section"><div className="wrap"><h2>Or start with the job</h2><p className="lead">Put in your sizes and get everything you need to buy, with typical costs.</p>
      <div className="tiles jobs-tiles">{templates.map((t) => <Link key={t.id} href={`/jobs/${t.id}`}><Picture kind={t.kind} /><span>{t.name}</span></Link>)}</div></div></section>

    <section className="section tint" id="near-you"><div className="wrap"><h2>Suppliers near you</h2><p className="lead">Heavy materials are often best bought local, and stone can come straight from the quarry.</p><NearMe /></div></section>

    <section className="section"><div className="wrap split"><div>
      <h2>Price the whole job</h2>
      <p className="lead">Paste your list, send it to your merchants, and see who is cheapest on every line. Then turn it into a quote for your customer.</p>
      <p className="rowline"><Link className="btn" href="/list">Start a job list</Link><span className="soft">Free, no sign-up</span></p>
      <p className="soft">{reads ? <>Got quotes as PDFs or photos? <Link href="/signup">Join free</Link> and we read them for you.</> : <>Coming soon: upload quotes as PDFs or photos and we read them for you.</>}</p>
      </div><div className="card"><MiniCompare /><p className="soft small" style={{ margin: ".75rem 0 0" }}>Made-up prices, to show the idea.</p></div></div>
      <ol className="wrap steps">{([["List what you need", "Paste it, or send it from the calculator."], ["Ask your merchants", "WhatsApp or email, in one message."], ["Order the best", "Or split it, if that beats delivery."]] as const).map(([t, d], i) => <li key={t}><StepArt n={(i + 1) as 1 | 2 | 3} /><h3>{t}</h3><p>{d}</p></li>)}</ol></section>

    <section className="section tint"><div className="prose qa"><h2>Good to know</h2>
      <details><summary>{priced ? "Where do the prices come from?" : "Where do the typical prices come from?"}</summary><p>Typical prices come from published guides and price lists. Each one names its source and date. They are not quotes. {priced ? "Store prices come from the stores themselves and are refreshed daily, but check before you buy." : "We are asking stores to supply live prices. Until then, each button opens your search on the store’s own site."}</p></details>
      <details><summary>Can stores pay to be listed first?</summary><p>No. We may earn a commission when you buy through some links. It does not change the order you see or the price you pay.</p></details>
      <details><summary>Will merchants see my trade prices?</summary><p>No. Job lists stay on your own device. Quotes and price lists you add to an account are private to it.</p></details>
      <details><summary>Is {site.name} free?</summary><p>Prices, quantities, common jobs, job lists and finding suppliers are free. {open && !reads && "So is an account, where you can save your trade prices. "}{reads ? <>Reading your quotes for you is free to start, with a paid plan for more. See <Link href="/pricing">pricing</Link>.</> : "Reading your quotes for you will be free to start when it opens, with a paid plan for more."}</p></details>
    </div></section>
  </>;
}
