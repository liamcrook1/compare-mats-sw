import type { Metadata } from "next";
import Link from "next/link";
import { VAT_RATE } from "@/lib/compare";
import { AddToList } from "@/components/AddToList";
import { GuideNote } from "@/components/GuideNote";
import { NearMe } from "@/components/NearMe";
import { Picture } from "@/components/Pictures";
import { PriceGuide } from "@/components/PriceGuide";
import { discountFor, lessDiscount } from "@/lib/discount";
import { hasAccounts, hasAi } from "@/lib/env";
import { day, gbp, gbpUnit, per } from "@/lib/format";
import { guideFor } from "@/lib/guide";
import { find, myDiscounts, myLists, websiteMerchants, type Found } from "@/lib/prices";
import { popular, storeLinks } from "@/lib/stores";
import { getUser } from "@/lib/supabase/server";
export const metadata: Metadata = { title: "Building material prices", description: "Typical UK prices for bricks, blocks, timber, plasterboard, roofing, drainage and more, each with its source. Then check stores and suppliers near you." };

type Offer = Found & { merchant: string; mine: number | null };
type Params = { q?: string | string[]; vat?: string; stock?: string };
export default async function Page({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const q = (typeof params.q === "string" ? params.q : "").trim().slice(0, 100);
  const user = await getUser();
  // The public shops with VAT; people with accounts mostly price without it.
  const inc = params.vat ? params.vat === "inc" : !user;
  const stockOnly = params.stock === "in";
  const show = (n: number) => gbpUnit(inc ? n * (1 + VAT_RATE) : n);
  const link = (p: { vat?: string; stock?: string }) => `/prices?${new URLSearchParams({ q, vat: inc ? "inc" : "ex", ...(stockOnly ? { stock: "in" } : {}), ...p })}`;

  const merchants = hasAccounts() ? await websiteMerchants() : [];
  const [lists, discounts] = user ? await Promise.all([myLists(user.id), myDiscounts(user.id)]) : [[], []];
  const found: Offer[] = q ? (await Promise.all(merchants.map(async (m) => (await find([q], { merchant: m.merchant }, 12)).map((f) => {
    const d = discountFor(discounts, m.merchant, f.category);
    return { ...f, merchant: m.merchant, mine: d ? lessDiscount(f.price, d) : null };
  })))).flat() : [];
  const web = stockOnly ? found.filter((o) => o.in_stock) : found;
  const trade = q ? (await Promise.all(lists.map(async (l) => (await find([q], { list: l.id }, 8)).map((f) => ({ ...f, merchant: l.merchant }))))).flat() : [];
  // The same barcode at two merchants is the same product, so show those together.
  const groups = new Map<string, Offer[]>();
  for (const o of web) { const k = o.ean ?? `${o.merchant}/${o.ref}`; groups.set(k, [...(groups.get(k) ?? []), o]); }
  const cost = (o: Offer) => o.mine ?? o.price;
  const typical = q ? guideFor(q) : null;
  const ask = `/app/ask?${new URLSearchParams({ q })}`;

  return <div className="wrap page">
    <h1>{q ? "Find a material" : "Building material prices"}</h1>
    <form className="search" role="search"><label className="sr" htmlFor="q">What do you need?</label><input id="q" name="q" type="search" maxLength={100} defaultValue={q} placeholder="Red facing bricks" required />{params.vat && <input type="hidden" name="vat" value={inc ? "inc" : "ex"} />}<button className="btn">Search</button></form>
    {!q && <><p className="lead">Type a product and size, or start with one of these.</p><div className="tiles five">{popular.map((s) => <Link key={s.q} href={`/prices?${new URLSearchParams({ q: s.q })}`}><Picture kind={s.kind} /><span>{s.q}</span></Link>)}</div>
      <section style={{ marginTop: "3rem" }}><h2>Typical UK prices</h2><p className="lead">From published guides and price lists, so you know what fair looks like. Pick one for common amounts, sources and stores.</p><PriceGuide />
        <p className="soft small" style={{ marginTop: "1rem" }}>Before delivery. Not quotes. Prices vary by area, brand and quantity.</p></section></>}
    {typical && <section className="card fair"><Picture kind={typical.kind} /><div><h2>Typically {gbp(typical.low)} to {gbp(typical.high)} <span className="soft">{typical.unit === "each" ? "each" : `per ${typical.unit}`}</span></h2><p style={{ marginBottom: ".5rem" }}><Link href={`/prices/${typical.id}`}>{typical.name}</Link></p><GuideNote g={typical} /></div></section>}
    {q && <AddToList item={{ name: q, qty: null, unit: typical && typical.unit !== "each" ? typical.unit : "" }} />}
    {q && (found.length > 0 || trade.length > 0) && <p className="toggles"><span>Prices {inc ? "include" : "exclude"} VAT. <Link href={link({ vat: inc ? "ex" : "inc" })}>{inc ? "Show without VAT" : "Show with VAT"}</Link></span>
      {found.some((o) => o.in_stock !== null) && <Link href={stockOnly ? link({ stock: "" }) : link({ stock: "in" })}>{stockOnly ? "Show everything" : "Only show items in stock online"}</Link>}</p>}
    {trade.length > 0 && <section><h2>Your trade prices</h2><ul className="found">{trade.sort((a, b) => a.price - b.price).map((f) => <li key={f.ref}><h3>{f.name}</h3><div className="offer"><span>{f.merchant}</span><span><strong>{show(f.price)}</strong> {per(f.unit)}</span></div></li>)}</ul></section>}
    {web.length > 0 && <section><h2>Shop prices</h2><p className="soft small">Delivery is not included, and prices may have changed since they were updated.{discounts.length > 0 && " Prices with your discount are estimates."} We may earn a commission if you buy through these links.</p>
      <ul className="found">{[...groups.entries()].map(([k, os]) => <li key={k}><h3>{os[0].name}</h3>{os.sort((a, b) => cost(a) - cost(b)).map((o, i) => <div className="offer" key={o.merchant + o.ref}>
        <span><a href={o.url} rel="sponsored nofollow noopener" target="_blank">View at {o.merchant}</a>{o.in_stock !== null && <span className={o.in_stock ? "soft small" : "none small"}> {o.in_stock ? "In stock online" : "Out of stock online"}</span>}</span>
        <span>{o.mine !== null && <span className="soft">{show(o.price)} before your discount </span>}{os.length > 1 && i === 0 ? <mark><strong>{show(cost(o))}</strong></mark> : <strong>{show(cost(o))}</strong>}</span></div>)}</li>)}</ul></section>}
    {q && merchants.length > 0 && !web.length && <p>{stockOnly ? "Nothing is showing as in stock online." : `No shop prices found for “${q}”. Try fewer words, such as the product and one size.`}</p>}
    {q && <section><h2>{found.length ? "Check these stores too" : `Search each store for “${q}”`}</h2><p className="lead">We don’t have their prices yet. Each button opens the store’s own search, with price and local stock.</p>
      <ul className="links">{storeLinks(q, merchants.map((m) => m.merchant)).map((s) => <li key={s.name}><a className="btn plain" href={s.url} target="_blank" rel="nofollow noopener">{s.name}</a></li>)}</ul></section>}
    {q && <section className="sheet"><h2>Stop ringing round</h2><p>Ask all your usual merchants for price and stock in one message.</p>{user ? <Link className="btn" href={ask}>Ask my merchants</Link> : hasAccounts() ? <Link className="btn" href="/signup">Create a free account to ask</Link> : <p style={{ margin: 0 }}><strong>Coming soon,</strong> with free accounts.</p>}</section>}
    {q && <section style={{ marginTop: "2.5rem" }}><h2>Suppliers near you</h2><NearMe /></section>}
    {merchants.length > 0 && <p className="soft small" style={{ marginTop: "1.5rem" }}>Shop prices from {merchants.map((m) => `${m.merchant} (updated ${day(m.seen_at)})`).join(", ")}.</p>}
    {q && user && hasAi() && <p style={{ marginTop: "1rem" }}><Link href="/app/new">Price a whole materials list</Link></p>}
  </div>;
}
