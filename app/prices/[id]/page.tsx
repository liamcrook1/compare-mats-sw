import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToList } from "@/components/AddToList";
import { Sources } from "@/components/GuideNote";
import { NearMe } from "@/components/NearMe";
import { Picture } from "@/components/Pictures";
import { QuoteCheck } from "@/components/QuoteCheck";
import { VAT_RATE } from "@/lib/compare";
import { gbp } from "@/lib/format";
import { guide, guides, type Guide } from "@/lib/guide";
import { storeLinks } from "@/lib/stores";
import { buildJob, templates } from "@/lib/templates";

type Props = { params: Promise<{ id: string }> };
export const generateStaticParams = () => guides.map((g) => ({ id: g.id }));
const per = (g: Guide) => (g.unit === "each" ? "each" : `per ${g.unit}`);
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = guide((await params).id);
  return g ? { title: `${g.name}: typical UK price`, description: `${g.name} typically cost ${gbp(g.low)} to ${gbp(g.high)} ${per(g)} in the UK. See the sources, common amounts and where to buy.` } : {};
}
const amounts = (u: string) => ({ brick: [100, 500, 1000], block: [50, 100, 500], tile: [100, 500, 1000], slate: [100, 500, 1000], sheet: [5, 10, 50], bag: [5, 20, 50], "m²": [10, 20, 50], metre: [10, 50, 100] })[u] ?? [2, 5, 10];
export default async function Page({ params }: Props) {
  const g = guide((await params).id);
  if (!g) notFound();
  const jobs = templates.filter((t) => buildJob(t, Object.fromEntries(t.fields.map((f) => [f.key, f.start])))!.some((l) => l.g === g.id));
  const near = guides.filter((x) => x.trade === g.trade && x.id !== g.id), money = (n: number) => (n < 20 ? gbp(n) : `£${Math.round(n).toLocaleString("en-GB")}`);
  const rows = [1, ...amounts(g.unit)];
  return <div className="wrap page">
    <p><Link href="/prices">All prices</Link></p>
    <div className="pricehead"><Picture kind={g.kind} /><div><h1>{g.name}</h1><p className="big"><strong>{gbp(g.low)} to {gbp(g.high)}</strong> {per(g)}</p>
      <p className="soft">{g.vat === "inc" ? `With VAT. Without it, ${gbp(g.low / (1 + VAT_RATE))} to ${gbp(g.high / (1 + VAT_RATE))}.` : "The source does not say whether VAT is included."} Before delivery. {g.note}</p></div></div>
    <AddToList item={{ name: g.name, qty: 1, unit: g.unit === "each" ? "" : g.unit, g: g.id }} />
    <div className="calcgrid" style={{ marginTop: "2rem" }}>
      <section className="card"><h2>What common amounts cost</h2><table className="mini"><thead><tr><th scope="col">Amount</th><th scope="col">Typical cost</th></tr></thead><tbody>{rows.map((n) => <tr key={n}><th scope="row">{n.toLocaleString("en-GB")}{["m²"].includes(g.unit) ? g.unit : g.unit === "metre" ? "m" : ""}</th><td>{money(g.low * n)} to {money(g.high * n)}</td></tr>)}</tbody></table>
        <p className="soft small" style={{ margin: "1rem 0 0" }}>Buying a full pack or pallet is often cheaper. Trade accounts often pay less.</p></section>
      <div className="stack"><QuoteCheck id={g.id} /><section className="card"><h2>Check today’s price</h2><p>Each button opens the store’s own search.</p><ul className="links">{storeLinks(g.name.replace(/,/g, "")).map((s) => <li key={s.name}><a className="btn plain sm" href={s.url} target="_blank" rel="nofollow noopener">{s.name}</a></li>)}</ul>
        <h3>Where this price comes from</h3><p style={{ margin: 0 }}><Sources g={g} />. A guide, not a quote.</p></section></div></div>
    {jobs.length > 0 && <section className="more"><h2>Used in these jobs</h2><div className="tiles jobs-tiles">{jobs.map((t) => <Link key={t.id} href={`/jobs/${t.id}`}><Picture kind={t.kind} /><span>{t.name}</span></Link>)}</div></section>}
    <section className="more"><h2>Suppliers near you</h2><NearMe /></section>
    <section className="more"><h2>More in {g.trade.toLowerCase()}</h2><ul className="links">{near.map((x) => <li key={x.id}><Link className="btn plain sm" href={`/prices/${x.id}`}>{x.name}</Link></li>)}</ul></section>
  </div>;
}
