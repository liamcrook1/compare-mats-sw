"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { gbp, num } from "@/lib/format";
import { addJob, typicalCost } from "@/lib/joblist";
import { buildJob, starts, template, type FieldDef } from "@/lib/templates";
import { Num } from "./Num";

const money = (n: number) => (n < 20 ? gbp(n) : `£${Math.round(n).toLocaleString("en-GB")}`);
const plural = (u: string, n: number) => (["", "each"].includes(u) ? "" : u === "metre" ? "m" : /[²³]$/.test(u) || n === 1 ? u : u === "box" ? "boxes" : `${u}s`);
export function JobBuilder({ id }: { id: string }) {
  const t = template(id)!, router = useRouter(), uid = useId();
  const [v, setV] = useState(starts(t)), [on, setOn] = useState<string[]>([]);
  const [qty, setQty] = useState<Record<string, number | null>>({}), [mine, setMine] = useState<Record<string, number | null>>({});
  const [error, setError] = useState("");
  const lines = buildJob(t, v, on), first = starts(t), changed = t.settings.some((f) => v[f.key] !== first[f.key]);
  const rows = lines?.map((l) => { const q = l.name in qty ? qty[l.name] : l.qty, item = { ...l, qty: q, id: l.name }, own = mine[l.name]; return { item, edited: l.name in qty && qty[l.name] !== l.qty, own, cost: q && own ? { low: own * q, high: own * q } : typicalCost(item) }; }) ?? null;
  const priced = rows?.filter((r) => r.cost) ?? [], low = priced.reduce((s, r) => s + r.cost!.low, 0), high = priced.reduce((s, r) => s + r.cost!.high, 0);
  // Changing a size or an assumption works every amount out again.
  const set = (k: string, n: number | null) => { setV({ ...v, [k]: n }); setQty({}); };
  const box = (f: FieldDef) => <div key={f.key}><label htmlFor={uid + f.key}>{f.label}</label>{f.options ? <select id={uid + f.key} value={v[f.key] ?? ""} onChange={(e) => set(f.key, Number(e.target.value))}>{f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select> : <Num id={uid + f.key} value={v[f.key]} onChange={(n) => set(f.key, n)} />}</div>;
  const save = () => {
    if (!rows) return;
    const size = t.fields.filter((f) => !f.options).map((f) => `${num(v[f.key]!)}m`).join(" x ");
    if (addJob(`${t.name}, ${size}`, rows.filter((r) => r.item.qty).map(({ item: { id: _, ...l }, own }) => ({ ...l, mine: own })))) router.push("/list"); else setError("This browser will not save lists.");
  };
  return <div className="calcgrid jobbuild" data-ready>
    <div className="stack">
      <section className="card"><h2>Your sizes</h2><div className="calcfields">{t.fields.map(box)}</div></section>
      <section className="card"><div className="rowline between"><h2>What we have assumed</h2>{changed && <button type="button" className="linkbtn" onClick={() => { setV({ ...v, ...Object.fromEntries(t.settings.map((f) => [f.key, f.start])) }); setQty({}); }}>Put back</button>}</div><p className="soft">Change anything that is different on your job.</p><div className="calcfields">{t.settings.map(box)}</div></section>
      <section className="card"><div className="rowline between"><h2>Add what else you need</h2><button type="button" className="linkbtn" onClick={() => setOn(on.length === t.extras.length ? [] : t.extras.map((e) => e.key))}>{on.length === t.extras.length ? "Clear all" : "Add all"}</button></div>
        <ul className="extras">{t.extras.map((e) => <li key={e.key}><label><input type="checkbox" checked={on.includes(e.key)} onChange={(x) => setOn(x.target.checked ? [...on, e.key] : on.filter((k) => k !== e.key))} /><span>{e.name}<span className="soft small">{e.basis}</span></span></label></li>)}</ul>
        <p className="soft small" style={{ margin: "1rem 0 0" }}><strong>Still not included:</strong> {t.leaves}</p></section></div>
    <section className="card buy"><h2>What to buy</h2>
      {rows ? <><p className="soft">Amounts follow your sizes. Change any amount, or type in your own price with VAT.</p>
        <ul className="buylist">{rows.map(({ item, own, cost, edited }) => <li key={item.name}><div className="what"><strong>{item.g ? <Link href={`/prices/${item.g}`}>{item.name}</Link> : item.name}</strong><span className={cost ? undefined : "none"} aria-live="polite">{!cost ? "Type a price" : own ? money(cost.low) : `${money(cost.low)} to ${money(cost.high)}`}</span></div>
          <div className="nums"><label><span>Amount</span><span className="unit"><Num key={`${item.name}${edited}`} label={`Amount of ${item.name}`} value={item.qty} onChange={(n) => setQty({ ...qty, [item.name]: n })} />{plural(item.unit, item.qty ?? 0)}</span></label>
            <label><span>Your price each</span><Num label={`Your price for ${item.name}`} placeholder="£ optional" value={own ?? null} onChange={(n) => setMine({ ...mine, [item.name]: n })} /></label></div></li>)}</ul>
        <div aria-live="polite">{priced.length > 0 && <p className="range" style={{ margin: "1.25rem 0 .25rem" }}>{low === high ? money(low) : `Typically ${money(low)} to ${money(high)}`}{priced.length < rows.length && <span className="soft small"> for {priced.length} of {rows.length} materials</span>}</p>}</div>
        <p className="soft small">Typical costs are from published UK guides, some of which do not say whether VAT is included. Not a quote.</p>
        <div className="rowline"><button type="button" className="btn" onClick={save}>Save as a job list</button><span role="status">{error}</span></div>
        <p className="soft small" style={{ margin: ".75rem 0 0" }}>Then ask merchants, compare what they charge and quote your customer.</p></> : <p role="status">Fill in every size and assumption with a sensible number to see the list.</p>}</section></div>;
}
