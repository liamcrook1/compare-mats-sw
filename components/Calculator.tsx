"use client";
import { useEffect, useId, useState } from "react";
import { cost, materials, work, type Field, type Material } from "@/lib/calc";
import { suits, typical as typicalConcrete } from "@/lib/concrete";
import { gbp, num } from "@/lib/format";
import { storeLinks } from "@/lib/stores";
import { AddToList } from "./AddToList";
import { GuideNote } from "./GuideNote";
import { Num } from "./Num";
import { Picture } from "./Pictures";
import { ReadyMix } from "./ReadyMix";

const labels: Record<Field, string> = { length: "Length (m)", height: "Height (m)", width: "Width (m)", depth: "Depth (mm)", area: "Wall area (m²)", coats: "Coats" };
const whole = (n: number) => (n < 20 ? gbp(n) : `£${Math.round(n).toLocaleString("en-GB")}`);
type Price = { where: string; price: number | null };
const listName = (m: Material, v: number) => ({ bricks: "Facing bricks", blocks: "Dense concrete blocks, 100mm", plasterboard: `Plasterboard, 12.5mm, ${m.variants?.[v].label}`, insulation: `PIR insulation, ${m.variants?.[v].label}`, paving: `Paving slabs, ${m.variants?.[v].label}`, concrete: "Concrete mix, 20kg", sand: "Sharp sand", subbase: "MOT Type 1", gravel: "Gravel, 10mm", paint: "White matt emulsion paint, 10 litres" })[m.kind];
const blank = (): Price[] => [{ where: "", price: null }, { where: "", price: null }];

/** Everything happens in the visitor's browser. Nothing they type is sent anywhere. */
export function Calculator() {
  const [i, setI] = useState(0);
  const [values, setValues] = useState<Partial<Record<Field, number | null>>>(materials[0].start);
  const [variant, setVariant] = useState(0);
  const [spare, setSpare] = useState(materials[0].spare);
  const [prices, setPrices] = useState<Price[]>(blank);
  const [ready, setReady] = useState(false);
  const id = useId();
  useEffect(() => setReady(true), []);
  const m = materials[i], r = work(m, values, variant, spare), typical = r && cost(m, r, variant), m3 = r?.m3, lorry = !!m3 && m3 >= 0.5, load = lorry ? typicalConcrete(suits(m3), m3, "none") : null;
  const choose = (n: number) => { setI(n); setValues(materials[n].start); setVariant(0); setSpare(materials[n].spare); setPrices(blank()); };
  const costs = prices.map((p) => (r && p.price ? Math.round(p.price * r.need * 100) / 100 : null));
  const known = costs.filter((c): c is number => c !== null), low = Math.min(...known), gap = known.length > 1 ? Math.max(...known) - low : 0;
  const side = values.height ?? values.width ?? 0, len = values.length ?? 0, ratio = Math.min(2.4, Math.max(0.6, side ? len / side : 1.6)), w = ratio > 1.5 ? 190 : 126 * ratio, h = w / ratio;

  return <div className="calc" data-ready={ready || undefined}>
    <div className="tiles" role="group" aria-label="Choose a material">{materials.map((x, n) => <button type="button" key={x.kind} aria-pressed={n === i} onClick={() => choose(n)}><Picture kind={x.kind} /><span>{x.name}</span></button>)}</div>
    <div className="calcgrid">
      <div className="card"><h3>Your job</h3>
        <div className="calcfields">{m.fields.map((f) => <div key={f}><label htmlFor={id + f}>{labels[f]}</label><Num key={m.kind} id={id + f} value={values[f] ?? null} onChange={(n) => setValues({ ...values, [f]: n })} /></div>)}
          {m.variants && <div><label htmlFor={id + "v"}>{m.variantLabel}</label><select id={id + "v"} value={variant} onChange={(e) => setVariant(Number(e.target.value))}>{m.variants.map((v, n) => <option key={v.label} value={n}>{v.label}</option>)}</select></div>}
          <div><label htmlFor={id + "s"}>{m.extra.label}</label><select id={id + "s"} value={spare} onChange={(e) => setSpare(Number(e.target.value))}>{[0, 5, 10, 15].map((s) => <option key={s} value={s}>{s ? `${s}%` : "None"}</option>)}</select></div></div>
        {m.kind !== "paint" && r && <svg className="sketch" viewBox="0 0 260 170" role="img" aria-label={`${m.fields.includes("height") ? "Wall" : "Area"} ${num(len)} metres by ${num(side)} metres`}>
          <defs><pattern id={id + "p"} width="24" height="16" patternUnits="userSpaceOnUse"><rect width="24" height="16" fill="#f1cdc3" /><path d="M0 0h24M0 8h24M12 0v8M0 8v8M24 8v8" stroke="#fff" strokeWidth="1.600" /></pattern></defs>
          <rect x={150 - w / 2} y={72 - h / 2} width={w} height={h} fill={m.kind === "bricks" || m.kind === "blocks" ? `url(#${id}p)` : "#f1cdc3"} stroke="#cf3b22" strokeWidth="2" />
          <text x="150" y={72 + h / 2 + 22} textAnchor="middle">{num(len)}m</text><text x={150 - w / 2 - 10} y="77" textAnchor="end">{num(side)}m</text></svg>}
      </div>
      <div className="card answer" aria-live="polite"><h3>You need about</h3>
        {r ? <><p className="big">{m3 ? <><strong>{num(Math.ceil(m3 * 100 - 1e-6) / 100)}</strong> m³</> : <><strong>{num(r.need)}</strong> {r.need === 1 ? m.unit[0] : m.unit[1]}</>}</p>
          {load && <p className="range">Typically {whole(load[0])} to {whole(load[1])} delivered</p>}
          {typical && <p className="range">Typically {whole(typical.low)} to {whole(typical.high)}</p>}<p className="soft small">For {num(r.area)}m²{spare > 0 && `, including ${spare}% ${m.extra.said}`}. {m3 && `That is ${num(r.need)} bags of 20kg. `}{r.tonnes && `That is ${num(Math.ceil(r.tonnes * 10 - 1e-6) / 10)} tonnes. `}{m.how}{r.tonnes && r.tonnes > 8 ? " For this much, ask about a loose load too." : ""}</p>
          {lorry && <p>At this size a lorry usually beats bags. Compare your options below, then ask local suppliers.</p>}
          {typical && <GuideNote g={typical.guide} />}
          <AddToList item={{ name: lorry ? "Concrete" : listName(m, variant), qty: lorry ? Math.ceil(m3! * 10 - 1e-6) / 10 : m.kind === "paving" && typical ? Math.ceil(r.need * m.variants![variant].value * 10 - 1e-6) / 10 : m.kind === "paint" ? Math.ceil(r.need / 10 - 1e-6) : r.need, unit: lorry ? "m³" : m.kind === "paint" ? "tub" : m.kind === "bricks" || m.kind === "blocks" ? "" : m.kind === "paving" ? "m²" : (m.kind === "insulation" && !typical) ? "" : typical?.guide.unit ?? "bag", ...(typical && !lorry ? { g: typical.guide.id } : {}) }} /></> : <p>Fill in each size to see the answer.</p>}
        {!lorry && <>
        <h4>1. Check the price{m3 ? " of bags" : ""}</h4><ul className="links">{storeLinks(m.search).map((s) => <li key={s.name}><a className="btn plain sm" href={s.url} target="_blank" rel="nofollow noopener">{s.name}</a></li>)}</ul>
        <h4>2. Type in what each charges per {m.unit[0]}</h4>
        {prices.map((p, n) => <div className="pricerow" key={n}>
          <input aria-label={`Store ${n + 1}`} placeholder={n ? "Another store" : "Store"} maxLength={40} value={p.where} onChange={(e) => setPrices(prices.map((x, k) => (k === n ? { ...x, where: e.target.value } : x)))} />
          <Num label={`Price per ${m.unit[0]} at store ${n + 1}`} placeholder="£ price" value={p.price} onChange={(price) => setPrices((all) => all.map((x, k) => (k === n ? { ...x, price } : x)))} />
          <output className={costs[n] !== null && gap > 0 && costs[n] === low ? "best" : undefined}>{costs[n] === null ? "" : gbp(costs[n]!)}</output></div>)}
        <div className="rowline">{prices.length < 5 && <button type="button" className="linkbtn" onClick={() => setPrices([...prices, { where: "", price: null }])}>Add another store</button>}
          {gap > 0 && <strong className="save">{prices[costs.indexOf(low)].where.trim() || "The cheapest"} saves you {gbp(gap)}</strong>}</div>
        </>}
      </div>
    </div>
    {m3 && <ReadyMix m3={m3} />}
  </div>;
}
