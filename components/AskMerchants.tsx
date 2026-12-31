"use client";
import Link from "next/link";
import { useState } from "react";
import { askMessage, mailLink, type Ask } from "@/lib/message";

type Contact = { id: string; name: string; email: string | null; phone: string | null };
export function AskMerchants({ canRead, initial, items }: { canRead: boolean; initial: Contact[]; items: string }) {
  const [contacts, setContacts] = useState(initial);
  const [off, setOff] = useState<string[]>([]);
  const [ask, setAsk] = useState<Ask>({ items, when: "", how: "deliver", postcode: "", name: "" });
  const [add, setAdd] = useState({ name: "", email: "", phone: "" });
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const chosen = contacts.filter((c) => c.email && !off.includes(c.id));
  const set = (p: Partial<Ask>) => { setAsk({ ...ask, ...p }); setNote(""); };

  async function call(method: string, body: unknown) {
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/contacts", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      return json;
    } catch (e) { setError(e instanceof TypeError ? "The connection dropped. Try again." : (e as Error).message); }
    finally { setBusy(false); }
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();
    const c = await call("POST", add);
    if (c) { setContacts([...contacts, c].sort((a, b) => a.name.localeCompare(b.name))); setAdd({ name: "", email: "", phone: "" }); }
  }
  const why = !ask.items.trim() ? "Say what you need." : !chosen.length ? "Choose at least one merchant with an email address." : "";

  return <div style={{ display: "grid", gap: "2rem" }}>
    {error && <p className="msg bad" role="alert" style={{ margin: 0 }}>{error}</p>}
    <section className="quote"><h2>What do you need?</h2>
      <label htmlFor="items">Items and quantities</label><textarea id="items" maxLength={1200} value={ask.items} onChange={(e) => set({ items: e.target.value })} placeholder={"500 red multi facing bricks, 65mm\n4 bulk bags building sand"} />
      <div className="fields cols" style={{ marginTop: "1rem" }}>
        <div><label htmlFor="how">Delivery</label><select id="how" value={ask.how} onChange={(e) => set({ how: e.target.value as Ask["how"] })}><option value="deliver">Deliver to site</option><option value="collect">I will collect</option></select></div>
        <div><label htmlFor="pc">{ask.how === "deliver" ? "Site postcode" : "Your postcode"}</label><input id="pc" maxLength={10} value={ask.postcode} onChange={(e) => set({ postcode: e.target.value })} /></div>
        <div><label htmlFor="when">When?</label><input id="when" maxLength={60} placeholder="by Friday" value={ask.when} onChange={(e) => set({ when: e.target.value })} /></div>
        <div><label htmlFor="who">Your name</label><input id="who" maxLength={80} autoComplete="name" value={ask.name} onChange={(e) => set({ name: e.target.value })} /></div></div></section>

    <section><h2>Your merchants</h2>
      {contacts.length > 0 && <ul className="found">{contacts.map((c) => <li key={c.id}><div className="offer">
        {c.email ? <label className="tick"><input type="checkbox" checked={!off.includes(c.id)} onChange={(e) => setOff(e.target.checked ? off.filter((i) => i !== c.id) : [...off, c.id])} /><span>{c.name} <span className="soft small">{c.email}</span></span></label> : <span>{c.name}</span>}
        <span className="rowline">{c.phone && <a href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}>Call {c.phone}</a>}<button className="linkbtn danger" disabled={busy} onClick={async () => { if (await call("DELETE", { id: c.id })) setContacts(contacts.filter((x) => x.id !== c.id)); }}>Remove<span className="sr"> {c.name}</span></button></span></div></li>)}</ul>}
      <form className="drop" onSubmit={save}><h3>{contacts.length ? "Add another branch" : "Add the branches you use"}</h3><div className="fields">
        <div><label htmlFor="cn">Merchant and branch</label><input id="cn" required maxLength={80} value={add.name} onChange={(e) => setAdd({ ...add, name: e.target.value })} /></div>
        <div><label htmlFor="ce">Email</label><input id="ce" type="email" maxLength={200} value={add.email} onChange={(e) => setAdd({ ...add, email: e.target.value })} /></div>
        <div><label htmlFor="cp">Phone</label><input id="cp" type="tel" maxLength={30} value={add.phone} onChange={(e) => setAdd({ ...add, phone: e.target.value })} /></div></div>
        <button className="btn plain" disabled={busy}>Save merchant</button></form></section>

    <section className="quote"><h2>Your message</h2><p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }} id="message">{askMessage(ask)}</p>
      <div className="rowline">{why ? <button className="btn" disabled>Open in my email</button> : <a className="btn" href={mailLink(chosen.map((c) => c.email!), ask)}>Open in my email</a>}
        <button className="btn plain" disabled={!ask.items.trim()} onClick={() => navigator.clipboard.writeText(askMessage(ask)).then(() => setNote("Copied. Paste it into WhatsApp or a text."), () => setNote("Copying did not work. Select the message and copy it yourself."))}>Copy message</button>
        <span className="soft" role="status">{note || why}</span></div>
      <p className="soft small" style={{ margin: "1rem 0 0" }}>Merchants cannot see who else you asked. When the prices come back, <Link href={canRead ? "/app/new" : "/list"}>add them as quotes</Link> to compare.</p></section>
  </div>;
}
