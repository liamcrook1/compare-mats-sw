import Link from "next/link";
import { connection } from "next/server";
import { Courses } from "@/components/Courses";
import { Sheet } from "@/components/Sheet";
import { site } from "@/lib/config";
import { hasAccounts } from "@/lib/env";
import { example } from "@/lib/example";
import { andList } from "@/lib/format";
import { websiteMerchants } from "@/lib/prices";
import { popular, storeNames } from "@/lib/stores";

export default async function Home({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const { notice } = await searchParams;
  await connection();
  const open = hasAccounts();
  // Only promise "cheapest" once at least one store's prices are connected.
  const priced = open && (await websiteMerchants().catch(() => [])).length > 0;
  return <>
    <section className="hero"><div className="wrap herogrid"><div>
      {notice === "deleted" && <p className="msg" style={{ color: "var(--ink)" }}>Your account and saved comparisons have been deleted.</p>}
      <h1>{priced ? "Find where your materials are cheapest" : "One search for building materials"}</h1>
      <p>{priced ? "See prices side by side, then buy from the store you choose." : `Type it once, then check price and stock at ${["no", "one", "two", "three", "four", "five", "six"][storeNames.length] ?? storeNames.length} big stores with one tap each.`}</p>
      <form className="search" action="/prices" role="search"><label className="sr" htmlFor="q">What do you need?</label><input id="q" name="q" type="search" maxLength={100} placeholder="What do you need?" required /><button className="btn marker">Find it</button></form>
      <ul className="chips" aria-label="Popular searches">{popular.map((s) => <li key={s}><Link href={`/prices?${new URLSearchParams({ q: s })}`}>{s}</Link></li>)}</ul>
    </div><Courses /></div></section>

    <div className="paths">
      <section><h2>Doing a job at home</h2>
        <ul><li>No account needed, and free to use</li><li>Search {andList(storeNames)} from one place</li><li>You buy from the store as normal</li></ul>
        <Link className="btn" href="/prices">Find a material</Link></section>
      <section><h2>Pricing jobs for a living</h2>
        <ul><li>Compare merchant quotes line by line, on the same units and VAT</li><li>Keep your own trade prices, private to you</li><li>Ask all your usual branches for price and stock in one message</li></ul>
        {open ? <Link className="btn" href="/signup">Create a free account</Link> : <p style={{ margin: 0 }}><strong>Coming soon.</strong> <Link href="/how-it-works">See how it will work</Link></p>}</section>
    </div>

    <section className="section"><div className="wrap">
      <h2>Three quotes in, one answer out</h2>
      <p>Merchants price in different units, with and without VAT, and leave things off. This is what a finished comparison looks like.</p>
      <Sheet data={example} /><p className="soft small" style={{ marginTop: ".6rem" }}>An example with made-up merchants and prices.</p>
    </div></section>

    <section className="section white"><div className="prose qa">
      <h2>Good questions</h2>
      <details><summary>Do you sell materials?</summary><p>No. You buy from the store or merchant, on their terms and at their price on the day.</p></details>
      <details><summary>{priced ? "Where do the prices come from?" : "Why can’t I see store prices here yet?"}</summary><p>We only show prices that stores supply to us, so they are accurate and used with permission. {priced ? "They are refreshed daily, but check the price at the store before you buy." : "We are asking stores to take part. Until then, each button opens your search on the store’s own site."}</p></details>
      <details><summary>Can stores pay to be listed first?</summary><p>No. We may earn a commission when you buy through some links, but it does not change the order you see or the price you pay.</p></details>
      <details><summary>Will merchants see my trade prices?</summary><p>No. Quotes and price lists you add are private to your account. Other customers and merchants cannot see them.</p></details>
      <details><summary>Is {site.name} free?</summary><p>Searching is free. {open ? <>Accounts are free to start, with a paid plan for people who compare more quotes. See <Link href="/pricing">pricing</Link>.</> : "Accounts will be free to start when they open, with a paid plan for people who compare more quotes."}</p></details>
    </div></section>
  </>;
}
