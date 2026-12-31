"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { gbp, num } from "@/lib/format";
import { itemText, LIMIT, loadJobs, newId, newJob, newShop, packList, parseList, saveJobs, toComparison, typicalCost, typicalFor, typicalTotal, unpackList, verdict, type Item, type Job, type Saved, type Shop } from "@/lib/joblist";
import { askMessage } from "@/lib/message";
import { tidyPostcode } from "@/lib/nearby";
import { ClientQuote } from "./ClientQuote";
import { Num } from "./Num";
import { Sheet } from "./Sheet";
import { usePostcode } from "./usePostcode";

const SAMPLE = "500 red facing bricks\n60 dense concrete blocks\n10 bags cement\n2 bulk bags building sand\n12 sheets plasterboard 12.5mm";
const said = { above: "Above typical", below: "Below typical", typical: "Typical" } as const;
const whole = (n: number) => `£${Math.round(n).toLocaleString("en-GB")}`;

/** Works without an account. The list and prices stay on the visitor's own device. */
export function JobList() {
  const [all, setAll] = useState<Saved | null>(null);
  const [text, setText] = useState(""), [note, setNote] = useState(""), [kept, setKept] = useState(true);
  const [when, setWhen] = useState(""), [who, setWho] = useState("");
  const [place, setPlace] = usePostcode();
  useEffect(() => {
    const s = loadJobs(), shared = location.hash.startsWith("#l=") ? unpackList(location.hash.slice(3)) : null;
    if (shared) {
      const jobs = s.jobs.filter((j) => j.items.length || j.title).slice(0, LIMIT.jobs - 1);
      const next = { open: shared.id, jobs: [shared, ...jobs] };
      setKept(saveJobs(next)); setAll(next); setNote("This list was shared with you. It is now saved on this device.");
      history.replaceState(null, "", location.pathname);
    } else setAll(s);
  }, []);
  const job = all?.jobs.find((j) => j.id === all.open) ?? all?.jobs[0];
  const data = useMemo(() => (job ? toComparison(job) : null), [job]);
  if (!all || !job) return <p className="busy">Opening your list</p>;

  const store = (s: Saved) => { setAll(s); setKept(saveJobs(s)); };
  const update = (p: Partial<Job>) => store({ ...all, jobs: all.jobs.map((j) => (j.id === job.id ? { ...j, ...p } : j)) });
  const setItem = (id: string, p: Partial<Item>) => update({ items: job.items.map((i) => (i.id === id ? { ...i, ...p } : i)) });
  const setShop = (id: string, p: Partial<Shop>) => update({ shops: job.shops.map((s) => (s.id === id ? { ...s, ...p } : s)) });
  const add = (t: string) => {
    const found = parseList(t), room = LIMIT.items - job.items.length;
    if (!found.length) return setNote("Type at least one material.");
    update({ items: [...job.items, ...found.slice(0, room)] }); setText("");
    setNote(found.length > room ? `A list holds ${LIMIT.items} items, so the last ${found.length - room} were left out.` : `Added ${found.length} ${found.length === 1 ? "item" : "items"}.`);
  };
  const startNew = () => { const j = newJob(); store({ open: j.id, jobs: [j, ...all.jobs].slice(0, LIMIT.jobs) }); setNote(""); };
  const remove = () => { const jobs = all.jobs.filter((j) => j.id !== job.id), left = jobs.length ? jobs : [newJob()]; store({ open: left[0].id, jobs: left }); setNote("List deleted."); };
  const total = typicalTotal(job.items), ready = job.items.filter((i) => i.name.trim());
  const message = askMessage({ items: ready.map(itemText).join("\n"), when, how: "deliver", postcode: tidyPostcode(place) ?? "", name: who });
  const copy = (t: string, ok: string) => navigator.clipboard.writeText(t).then(() => setNote(ok), () => setNote("Copying did not work. Select the text and copy it yourself."));

  return <div className="joblist" data-ready>
    <div className="jobhead noprint"><div><label htmlFor="jt">Job name</label><input id="jt" maxLength={80} placeholder="Rear extension" value={job.title} onChange={(e) => update({ title: e.target.value })} /></div>
      {all.jobs.length > 1 && <div><label htmlFor="js">Switch list</label><select id="js" value={job.id} onChange={(e) => { store({ ...all, open: e.target.value }); setNote(""); }}>{all.jobs.map((j, n) => <option key={j.id} value={j.id}>{j.title.trim() || `List ${n + 1}`} ({j.items.length})</option>)}</select></div>}
      <div className="rowline"><button type="button" className="btn plain" onClick={startNew} disabled={all.jobs.length >= LIMIT.jobs}>New list</button>{(job.items.length > 0 || all.jobs.length > 1) && <button type="button" className="linkbtn danger" onClick={() => { if (confirm("Delete this list and its prices?")) remove(); }}>Delete list</button>}</div></div>
    <p role="status" className={note ? "msg noprint" : "sr"}>{note}</p>
    {!kept && <p className="msg warn">This browser is not saving your list. Copy it before you close the page.</p>}

    <section><h2>1. What do you need?</h2>
      <form className="card noprint" onSubmit={(e) => { e.preventDefault(); add(text); }}><label htmlFor="jl">Type or paste your list, one item a line</label><textarea id="jl" rows={4} maxLength={6000} placeholder={SAMPLE} value={text} onChange={(e) => setText(e.target.value)} />
        <div className="rowline" style={{ marginTop: ".9rem" }}><button className="btn">Add to list</button>{!job.items.length && <button type="button" className="btn plain" onClick={() => add(SAMPLE)}>Try an example</button>}{!job.items.length && <span>or <Link href="/jobs">start from a common job</Link></span>}</div></form>
      {job.items.length > 0 && <div className="card items"><table className="edit"><thead><tr><th>Item</th><th className="n">Quantity</th><th className="u">Unit</th><th className="t">Typical cost</th><th className="x"><span className="sr">Remove</span></th></tr></thead><tbody>{job.items.map((i, n) => { const g = typicalFor(i), c = typicalCost(i); return <tr key={i.id} className={i.qty ? undefined : "odd"}>
        <td><input aria-label={`Item ${n + 1}`} maxLength={200} value={i.name} onChange={(e) => setItem(i.id, { name: e.target.value, g: undefined })} /></td>
        <td className="n" data-label="Quantity"><Num label={`Quantity ${n + 1}`} value={i.qty} onChange={(qty) => setItem(i.id, { qty })} /></td>
        <td className="u" data-label="Unit"><input aria-label={`Unit ${n + 1}`} maxLength={20} placeholder={g?.unit ?? "each"} value={i.unit} onChange={(e) => setItem(i.id, { unit: e.target.value })} /></td>
        <td className="t" data-label="Typical cost">{c ? <span title={g?.name}>{whole(c.low)} to {whole(c.high)}</span> : <span className="none">{i.qty ? "No guide yet" : "Add a quantity"}</span>}</td>
        <td className="x"><button type="button" className="xbtn" aria-label={`Remove ${i.name || `item ${n + 1}`}`} onClick={() => update({ items: job.items.filter((x) => x.id !== i.id) })}>×</button></td></tr>; })}</tbody></table>
        <div className="rowline between"><button type="button" className="linkbtn noprint" disabled={job.items.length >= LIMIT.items} onClick={() => update({ items: [...job.items, { id: newId(), name: "", qty: null, unit: "" }] })}>Add a line</button>
          {total.count > 0 && <p className="range" style={{ margin: 0 }}>Typically {whole(total.low)} to {whole(total.high)} <span className="soft small">for {total.count === ready.length ? "everything" : `${total.count} of ${ready.length} items`}</span></p>}</div>
        {total.count > 0 && <p className="soft small" style={{ margin: ".75rem 0 0" }}>From published UK guides, before delivery. Some do not say whether VAT is included. <Link href="/prices">See each source</Link>. Not a quote.</p>}</div>}
    </section>

    {ready.length > 0 && <>
      <section className="noprint"><h2>2. Ask for prices</h2><div className="card">
        <div className="fields cols"><div><label htmlFor="jp">Site postcode</label><input id="jp" maxLength={9} autoComplete="postal-code" placeholder="BA20 1TN" value={place} onChange={(e) => setPlace(e.target.value)} /></div>
          <div><label htmlFor="jw">Needed by</label><input id="jw" maxLength={60} placeholder="Friday" value={when} onChange={(e) => setWhen(e.target.value)} /></div>
          <div><label htmlFor="jn">Your name</label><input id="jn" maxLength={80} autoComplete="name" value={who} onChange={(e) => setWho(e.target.value)} /></div></div>
        <details className="ask"><summary>Read the message</summary><p id="jobmessage">{message}</p></details>
        <div className="rowline"><a className="btn" href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener">Send on WhatsApp</a>
          <a className="btn plain" href={`mailto:?subject=${encodeURIComponent(`Price request${job.title.trim() ? `: ${job.title.trim()}` : ""}`)}&body=${encodeURIComponent(message.replace(/\n/g, "\r\n"))}`}>Email it</a>
          <button type="button" className="btn plain" onClick={() => copy(message, "Message copied.")}>Copy message</button>
          <button type="button" className="btn plain" onClick={() => copy(`${location.origin}/list#l=${packList(job)}`, "Link copied. Anyone you send it to can open the list, without your prices.")}>Copy a link to this list</button></div></div></section>

      <section><h2>3. See who is cheapest</h2>
        <div className="shops noprint">{job.shops.map((s, n) => <fieldset className="card" key={s.id}><legend className="sr">{s.name || `Merchant ${n + 1}`}</legend>
          <div className="rowline between"><strong>Merchant {n + 1}</strong><button type="button" className="linkbtn danger" onClick={() => update({ shops: job.shops.filter((x) => x.id !== s.id) })}>Remove<span className="sr"> merchant {n + 1}</span></button></div>
          <input aria-label={`Name of merchant ${n + 1}`} maxLength={60} placeholder="Name and branch" value={s.name} onChange={(e) => setShop(s.id, { name: e.target.value })} />
          <div className="calcfields"><div><label htmlFor={`v${s.id}`}>Their prices are</label><select id={`v${s.id}`} value={s.vat} onChange={(e) => setShop(s.id, { vat: e.target.value as Shop["vat"] })}><option value="ex">Without VAT</option><option value="inc">With VAT</option></select></div>
            <div><label htmlFor={`d${s.id}`}>Delivery (£)</label><Num id={`d${s.id}`} placeholder="0 if free" value={s.delivery} onChange={(delivery) => setShop(s.id, { delivery })} /></div></div>
          <ul>{ready.map((i) => { const g = typicalFor(i), p = s.prices[i.id], v = g && p ? verdict(p, s.vat, g) : null; return <li key={i.id}><label htmlFor={s.id + i.id}>{i.name} <span className="soft small">per {i.unit && i.unit !== "each" ? i.unit : g && g.unit !== "each" ? g.unit : "item"}</span></label><div><Num id={s.id + i.id} placeholder="£" value={p ?? null} onChange={(x) => setShop(s.id, { prices: { ...s.prices, [i.id]: x } })} />{v && <span className={`flag ${v}`}>{said[v]}</span>}</div></li>; })}</ul></fieldset>)}
          {job.shops.length < LIMIT.shops && <button type="button" className="addshop" onClick={() => update({ shops: [...job.shops, ...(job.shops.length ? [newShop()] : [newShop(), newShop()])] })}>{job.shops.length ? "Add another merchant" : "Add the prices you were given"}</button>}</div>
        {data ? <><Sheet data={data} /><div className="rowline noprint" style={{ marginTop: "1rem" }}><button type="button" className="btn plain" onClick={() => print()}>Print or save as PDF</button></div></> : job.shops.length > 0 && <p className="soft">Add prices from two merchants to compare them.</p>}</section>
      <ClientQuote key={job.id} job={job} onChange={(client) => update({ client })} /></>}
    <p className="soft small noprint">Your lists and prices stay on this device. We cannot see them. Clearing your browser removes them. {num(all.jobs.length)} of {LIMIT.jobs} lists used.</p>
  </div>;
}
