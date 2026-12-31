"use client";
import { useId, useState } from "react";
import { enquiry, firmsNear, orderFor, quoteTotal, suits, typical, type Pump, type Quote, type Way } from "@/lib/concrete";
import { gbp, num } from "@/lib/format";
import { readyMix } from "@/lib/guide";
import { mapLink, tidyPostcode } from "@/lib/nearby";
import { Num } from "./Num";
import { ConcreteArt } from "./Pictures";
import { usePostcode } from "./usePostcode";

const ways: { way: Way; name: string; what: string }[] = [
  { way: "own", name: "Mix it yourself", what: "Ballast and cement in a mixer. Best for small jobs." },
  { way: "lorry", name: "Ready-mixed lorry", what: "Mixed at the plant and turned in a drum. You order the amount up front." },
  { way: "site", name: "Mixed on site", what: "A volumetric lorry mixes as it pours. You usually pay for what you use." },
];
const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;
const blank = (way: Quote["way"]): Quote => ({ name: "", way, rate: null, delivery: null, pump: null, other: null });

export function ReadyMix({ m3 }: { m3: number }) {
  const id = useId();
  const [pump, setPump] = useState<Pump>("none");
  const [mix, setMix] = useState(""), [when, setWhen] = useState(""), [note, setNote] = useState("");
  const [text, change] = usePostcode(), place = tidyPostcode(text);
  const [quotes, setQuotes] = useState<Quote[]>([blank("lorry"), blank("site")]);
  const best = suits(m3), totals = quotes.map((q) => quoteTotal(q, m3)), known = totals.filter((t): t is number => t !== null);
  const low = Math.min(...known), gap = known.length > 1 ? Math.max(...known) - low : 0;
  const set = (i: number, p: Partial<Quote>) => setQuotes((all) => all.map((q, k) => (k === i ? { ...q, ...p } : q)));
  const message = enquiry({ m3: Math.ceil(m3 * 10 - 1e-6) / 10, place: place ?? "", mix, pump, when });
  const links = place ? [["Ready-mixed concrete", "ready mix concrete supplier"], ["Mixed on site", "volumetric concrete supplier"], ["Concrete pump hire", "concrete pump hire"]] as const : [];

  return <section className="mixes" aria-label="Ways to get your concrete">
    <div className="between rowline"><h3>Three ways to get {num(Math.ceil(m3 * 100 - 1e-6) / 100)}m³</h3>
      <div className="inline"><label htmlFor={id + "p"}>Can the lorry reach the pour?</label><select id={id + "p"} value={pump} onChange={(e) => setPump(e.target.value as Pump)}><option value="none">Yes, no pump needed</option><option value="line">No, add a line pump</option><option value="boom">No, add a boom pump</option></select></div></div>
    <ul className="ways">{ways.map((w) => { const t = typical(w.way, m3, pump); return <li key={w.way} className={w.way === best ? "card fit" : "card"}>
      <ConcreteArt way={w.way} /><h4>{w.name}{w.way === best && <span className="tag">Usually suits this size</span>}</h4>
      <p className="range">{t ? <>{pounds(t[0])} to {pounds(t[1])}</> : "Ask for the minimum charge"}</p><p className="soft small">{w.what}{w.way === "lorry" && m3 > readyMix.fullLoad && ` About ${Math.ceil(m3 / readyMix.fullLoad)} loads of 6m³.`}</p></li>; })}</ul>
    <p className="soft small">Typical UK costs with VAT, for a standard mix{pump !== "none" && " and a day’s pump hire on the two lorry options"}. Not a quote. Worked out from {readyMix.sources.map((s, i) => <span key={s.url}>{i > 0 && " and "}<a href={s.url} target="_blank" rel="nofollow noopener">{s.name}</a></span>)}.</p>

    <div className="calcgrid">
      <div className="card"><h3>Find and ask suppliers</h3>
        <div className="calcfields">
          <div><label htmlFor={id + "c"}>Site postcode</label><input id={id + "c"} maxLength={9} autoComplete="postal-code" placeholder="BA20 1TN" value={text} onChange={(e) => change(e.target.value)} /></div>
          <div><label htmlFor={id + "w"}>When</label><input id={id + "w"} maxLength={40} placeholder="Friday morning" value={when} onChange={(e) => setWhen(e.target.value)} /></div>
          <div className="wide"><label htmlFor={id + "m"}>Mix, if you know it</label><input id={id + "m"} maxLength={60} placeholder="C25/30, or as the drawings say" value={mix} onChange={(e) => setMix(e.target.value)} /></div></div>
        {place ? <><ul className="links" style={{ marginTop: "1.1rem" }}>{links.map(([n, f]) => <li key={n}><a className="btn plain sm" href={mapLink(f, place)} target="_blank" rel="nofollow noopener">{n}</a></li>)}</ul>
          {firmsNear(place).length > 0 && <><h4>Listed around your area</h4><ul className="checks">{firmsNear(place).map((f) => <li key={f.name}><a href={mapLink(f.name, f.town)} target="_blank" rel="nofollow noopener">{f.name}</a><span className="soft small"> {f.does}, {f.town}</span></li>)}</ul><p className="soft small">From public listings, not recommendations. Check they cover you.</p></>}</>
          : <p className="soft small" style={{ marginTop: ".9rem" }}>Add a postcode to see ready-mix, on-site mixing and pump hire near the job.</p>}
        <details className="ask"><summary>Message asking for every charge</summary><p id="mixmessage">{message}</p></details>
        <div className="rowline"><button type="button" className="btn" onClick={() => navigator.clipboard.writeText(message).then(() => setNote("Copied. Paste it into an email or WhatsApp."), () => setNote("Copying did not work. Open the message and copy it yourself."))}>Copy the message</button><span className="soft small" role="status">{note}</span></div>
      </div>
      <div className="card"><h3>Compare what they quote</h3>
        {quotes.map((q, i) => <fieldset className="mixquote" key={i}><legend className="sr">Quote {i + 1}</legend>
          <div className="mixhead"><input aria-label={`Supplier ${i + 1}`} placeholder="Supplier" maxLength={40} value={q.name} onChange={(e) => set(i, { name: e.target.value })} />
            <select aria-label={`Type of lorry ${i + 1}`} value={q.way} onChange={(e) => set(i, { way: e.target.value as Quote["way"] })}><option value="lorry">Ready-mixed</option><option value="site">Mixed on site</option></select></div>
          <div className="mixnums">{([["rate", "£ per m³"], ["delivery", "Delivery, part load"], ["pump", "Pump"], ["other", "Other"]] as const).map(([k, l]) => <div key={k}><label htmlFor={`${id}${k}${i}`}>{l}</label><Num id={`${id}${k}${i}`} value={q[k]} onChange={(n) => set(i, { [k]: n })} /></div>)}</div>
          <output>{totals[i] !== null && <><span className={gap > 0 && totals[i] === low ? "best" : undefined}>{gbp(totals[i]!)}</span> <span className="soft small">for {num(orderFor(q.way, m3))}m³, {gbp(totals[i]! / m3)} per m³ used</span></>}</output></fieldset>)}
        <div className="rowline">{quotes.length < 5 && <button type="button" className="linkbtn" onClick={() => setQuotes([...quotes, blank("lorry")])}>Add another quote</button>}{gap > 0 && <strong className="save">{quotes[totals.indexOf(low)].name.trim() || "The cheapest"} saves you {gbp(gap)}</strong>}</div>
        <p className="soft small" style={{ margin: ".9rem 0 0" }}>Enter every quote on the same VAT basis. Ready-mixed is priced to the next half m³. Unloading often includes about 30 minutes, then waiting is charged.</p>
      </div>
    </div>
  </section>;
}
