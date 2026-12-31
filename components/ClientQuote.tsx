"use client";
import { bestMaterials, clientTotals, emptyClient, type Client } from "@/lib/clientquote";
import { gbp } from "@/lib/format";
import { itemText, type Job } from "@/lib/joblist";
import { Num } from "./Num";

export function ClientQuote({ job, onChange }: { job: Job; onChange: (c: Client) => void }) {
  const c = { ...emptyClient, ...job.client }, best = bestMaterials(job), cost = c.materials ?? best?.cost ?? null;
  const set = (p: Partial<Client>) => onChange({ ...c, ...p }), t = cost ? clientTotals(c, cost) : null;
  const print = () => { document.body.classList.add("printquote"); addEventListener("afterprint", () => document.body.classList.remove("printquote"), { once: true }); window.print(); };
  const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  return <section><h2 className="noprint">4. Quote your customer</h2><div className="calcgrid quotegrid">
    <div className="card noprint"><div className="calcfields">
      <div className="wide"><label htmlFor="cb">Your business name</label><input id="cb" maxLength={80} autoComplete="organization" value={c.business} onChange={(e) => set({ business: e.target.value })} /></div>
      <div className="wide"><label htmlFor="cc">Customer</label><input id="cc" maxLength={80} value={c.customer} onChange={(e) => set({ customer: e.target.value })} /></div>
      <div><label htmlFor="cm">Materials, no VAT (£)</label><Num id="cm" placeholder={best ? best.cost.toFixed(2) : "Type your cost"} value={c.materials} onChange={(materials) => set({ materials })} /></div>
      <div><label htmlFor="cu">Your markup (%)</label><Num id="cu" value={c.markup} onChange={(markup) => set({ markup })} /></div>
      <div><label htmlFor="cl">Labour (£)</label><Num id="cl" value={c.labour} onChange={(labour) => set({ labour })} /></div>
      <div><label htmlFor="cv">VAT registered?</label><select id="cv" value={c.registered ? "yes" : "no"} onChange={(e) => set({ registered: e.target.value === "yes" })}><option value="no">No</option><option value="yes">Yes, add 20%</option></select></div>
      <div className="wide"><label htmlFor="cn">Notes for the customer</label><textarea id="cn" rows={3} maxLength={600} placeholder="Start date, what is not included, payment terms" value={c.notes} onChange={(e) => set({ notes: e.target.value })} /></div></div>
      <p className="soft small" style={{ margin: "1rem 0 0" }}>{c.materials === null && best ? `Using ${best.from}’s price${best.delivery ? ", with delivery" : ", before delivery"}. Type over it to change it. ` : !best && c.materials === null ? "No merchant has priced everything yet, so type your materials cost. " : ""}{t && t.margin > 0 && `Your markup is ${gbp(t.margin)}. The customer does not see it. `}{!c.registered && "The VAT you pay on materials is included in your cost. "}Some work has a different VAT rate, so check yours.</p></div>
    <div className="card clientquote"><p className="soft small" style={{ margin: 0 }}>Quote, {today}</p><h3>{c.business.trim() || "Your business"}</h3>{c.customer.trim() && <p>For {c.customer.trim()}</p>}{job.title.trim() && <p><strong>{job.title.trim()}</strong></p>}
      {t ? <><table className="mini"><tbody><tr><th scope="row">Materials</th><td>{gbp(t.materials)}</td></tr>{t.labour > 0 && <tr><th scope="row">Labour</th><td>{gbp(t.labour)}</td></tr>}{c.registered && <><tr><th scope="row">Before VAT</th><td>{gbp(t.net)}</td></tr><tr><th scope="row">VAT at 20%</th><td>{gbp(t.vat)}</td></tr></>}<tr className="sum"><th scope="row">Total</th><td>{gbp(t.total)}</td></tr></tbody></table>
        <h4>Materials included</h4><ul className="plainlist">{job.items.filter((i) => i.name.trim()).map((i) => <li key={i.id}>{itemText(i)}</li>)}</ul>{c.notes.trim() && <><h4>Notes</h4><p style={{ whiteSpace: "pre-wrap" }}>{c.notes.trim()}</p></>}
        <button type="button" className="btn noprint" onClick={print}>Print or save as PDF</button></> : <p className="soft">Add your materials cost to see the quote.</p>}</div></div></section>;
}
