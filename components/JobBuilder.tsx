"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { gbp, num } from "@/lib/format";
import { addJob, typicalFor, typicalTotal } from "@/lib/joblist";
import { buildJob, template } from "@/lib/templates";
import { Num } from "./Num";

const money = (n: number) => (n < 20 ? gbp(n) : `£${Math.round(n).toLocaleString("en-GB")}`);
export function JobBuilder({ id }: { id: string }) {
  const t = template(id)!, router = useRouter();
  const [v, setV] = useState<Record<string, number | null>>(Object.fromEntries(t.fields.map((f) => [f.key, f.start])));
  const [error, setError] = useState("");
  const items = buildJob(t, v)?.map((l, i) => ({ ...l, id: String(i) })) ?? null, total = items && typicalTotal(items);
  const save = () => { if (!items) return; const size = t.fields.filter((f) => !f.options).map((f) => `${num(v[f.key]!)}m`).join(" x "); if (addJob(`${t.name}, ${size}`, items.map(({ id: _, ...l }) => l))) router.push("/list"); else setError("This browser will not save lists."); };
  return <div className="calcgrid jobbuild">
    <div className="card"><h2>Your sizes</h2><div className="calcfields">{t.fields.map((f) => <div key={f.key}><label htmlFor={f.key}>{f.label}</label>{f.options ? <select id={f.key} value={v[f.key] ?? ""} onChange={(e) => setV({ ...v, [f.key]: Number(e.target.value) })}>{f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select> : <Num id={f.key} value={v[f.key]} onChange={(n) => setV({ ...v, [f.key]: n })} />}</div>)}</div>
      <h3 style={{ marginTop: "1.75rem" }}>What we have assumed</h3><ul className="plainlist">{t.assumes.map((a) => <li key={a}>{a}</li>)}</ul><h3>Not included</h3><p style={{ margin: 0 }}>{t.leaves}</p></div>
    <div className="card" aria-live="polite"><h2>What to buy</h2>
      {items && total ? <><table className="mini"><thead><tr><th scope="col">Material</th><th scope="col">Amount</th><th scope="col">Typical cost</th></tr></thead><tbody>{items.map((l) => { const g = typicalFor(l); return <tr key={l.name}><th scope="row">{l.g ? <Link href={`/prices/${l.g}`}>{l.name}</Link> : l.name}</th><td>{num(l.qty!)}{l.unit === "m²" || l.unit === "m³" ? l.unit : l.unit === "metre" ? "m" : ["", "each"].includes(l.unit) ? "" : ` ${l.unit}${l.qty === 1 ? "" : l.unit === "box" ? "es" : "s"}`}</td><td>{g ? `${money(g.low * l.qty!)} to ${money(g.high * l.qty!)}` : <span className="none">Ask for a price</span>}</td></tr>; })}</tbody></table>
        <p className="range" style={{ margin: "1.25rem 0 .25rem" }}>Typically {money(total.low)} to {money(total.high)}{total.count < items.length && <span className="soft small"> for {total.count} of {items.length} materials</span>}</p>
        <p className="soft small">Materials only, before delivery and labour. From published UK guides, some of which do not say whether VAT is included. Not a quote.</p>
        <div className="rowline"><button type="button" className="btn" onClick={save}>Save as a job list</button><span role="status">{error}</span></div>
        <p className="soft small" style={{ margin: ".75rem 0 0" }}>Then change amounts, ask merchants and compare what they charge.</p></> : <p>Fill in each size to see the list.</p>}</div></div>;
}
