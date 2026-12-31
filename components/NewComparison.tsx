"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { lineDoesNotAdd, round2, totalGap } from "@/lib/compare";
import { site } from "@/lib/config";
import { day, gbp, num } from "@/lib/format";
import type { Merchant, SavedList, Source } from "@/lib/prices";
import type { Line, Quote } from "@/lib/types";

type Entry = { id: string; label: string; quote: Quote | null; reading: boolean; error: string };
type Failure = Error & { limit?: boolean };
let counter = 0;
const newId = (p: string) => `${p}${++counter}`;

/** Phone photos are often over the upload limit, so shrink them to a size that is still easy to read. */
export async function prepare(file: File): Promise<Blob> {
  if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) {
    if (file.size > 4_000_000) throw new Error("That PDF is over 4 MB. Save a smaller copy, or add photos of the pages.");
    return file;
  }
  let bmp: ImageBitmap;
  try { bmp = await createImageBitmap(file); }
  catch { throw new Error("This device could not open that file. Use a PDF, or a JPG or PNG photo."); }
  const scale = Math.min(1, 2200 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale); canvas.height = Math.round(bmp.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  return new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("That photo could not be prepared. Try another."))), "image/jpeg", 0.88));
}

export async function post(url: string, init: RequestInit) {
  let res: Response;
  try { res = await fetch(url, { method: "POST", ...init }); }
  catch { throw new Error("The connection dropped. Check your signal and try again."); }
  const json = await res.json().catch(() => null);
  if (!res.ok || !json) throw Object.assign(new Error(json?.error ?? "The site took too long to answer. Try again."), { limit: json?.code === "limit" });
  return json;
}

export function NewComparison({ lists, merchants }: { lists: SavedList[]; merchants: Merchant[] }) {
  const [picked, setPicked] = useState<string[]>([]);
  const options: { key: string; label: string; note: string; source: Source }[] = [
    ...lists.map((l) => ({ key: `l${l.id}`, label: `${l.merchant}, your trade prices`, note: l.valid_until && l.valid_until < new Date().toISOString().slice(0, 10) ? `Expired ${day(l.valid_until)}` : `${num(l.items)} items, added ${day(l.created_at)}`, source: { type: "list" as const, id: l.id } })),
    ...merchants.map((m) => ({ key: `w${m.merchant}`, label: `${m.merchant}, website prices`, note: `Updated ${day(m.seen_at)}`, source: { type: "web" as const, merchant: m.merchant } })),
  ];
  const [title, setTitle] = useState("");
  const [list, setList] = useState<Entry | null>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [paste, setPaste] = useState("");
  const [listText, setListText] = useState("");
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Failure | null>(null);
  const router = useRouter();
  const leaving = useRef(false);
  const started = entries.length > 0 || !!list;

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (started && !leaving.current) e.preventDefault(); };
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [started]);

  const patch = (id: string, p: Partial<Entry> | ((e: Entry) => Partial<Entry>)) => {
    const f = (e: Entry) => (e.id === id ? { ...e, ...(typeof p === "function" ? p(e) : p) } : e);
    setEntries((all) => all.map(f)); setList((l) => l && f(l));
  };

  async function read(id: string, source: File | string) {
    patch(id, { reading: true, error: "" });
    try {
      const body = new FormData();
      if (typeof source === "string") body.set("text", source); else body.set("file", await prepare(source), source.name);
      const { quote } = (await post("/api/read", { body })) as { quote: Omit<Quote, "id"> };
      const lines = quote.lines.map((l) => ({ ...l, id: newId("l") }));
      patch(id, (e) => ({
        reading: false,
        // A second page adds to the quote. Totals are usually on the last page.
        quote: e.quote ? { ...e.quote, supplier: e.quote.supplier || quote.supplier, lines: [...e.quote.lines, ...lines], delivery: quote.delivery ?? e.quote.delivery, printedTotal: quote.printedTotal ?? e.quote.printedTotal, vat: e.quote.vat === "unknown" ? quote.vat : e.quote.vat }
          : { ...quote, id: e.id, lines },
      }));
    } catch (err) {
      patch(id, { reading: false, error: (err as Error).message });
      if ((err as Failure).limit) setError(err as Failure);
    }
  }
  const blank = (label: string): Entry => ({ id: newId("q"), label, quote: null, reading: true, error: "" });
  function addQuotes(sources: (File | string)[]) {
    setError(null);
    const room = site.maxQuotes - entries.length - picked.length;
    if (sources.length > room) setError(new Error(`You can compare up to ${site.maxQuotes} merchants at once, so some files were not added.`));
    sources.slice(0, room).forEach((s) => { const e = blank(typeof s === "string" ? "Pasted quote" : s.name); setEntries((all) => [...all, e]); void read(e.id, s); });
  }
  function addList(s: File | string) { const e = blank("Materials list"); setList(e); void read(e.id, s); }

  const ready = entries.filter((e) => e.quote);
  const reading = entries.some((e) => e.reading) || !!list?.reading;
  const unnamed = ready.some((e) => !e.quote!.supplier.trim());
  const empty = ready.some((e) => !e.quote!.lines.length);
  const why = reading ? "Still reading your files." : ready.length + picked.length < 2 ? "Add at least two quotes or saved prices." : picked.length && !list?.quote?.lines.length ? "Add your materials list so we know which prices to look up." : unnamed ? "Give every quote a merchant name." : empty ? "One quote has no items. Remove it or add its items." : "";

  async function go() {
    setBusy(true); setError(null);
    const names = new Map<string, number>();
    const quotes = ready.map((e) => {
      // Two quotes from one merchant need telling apart in the results.
      const base = e.quote!.supplier.trim(), n = (names.get(base) ?? 0) + 1;
      names.set(base, n);
      return { ...e.quote!, supplier: n > 1 ? `${base.slice(0, 74)} (${n})` : base };
    });
    try {
      const { id } = await post("/api/comparisons", { headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        title: title.trim() || `Comparison, ${new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long" })}`, quotes, sources: options.filter((o) => picked.includes(o.key)).map((o) => o.source), need: list?.quote?.lines ?? [] }) });
      leaving.current = true;
      router.push(`/app/c/${id}`);
    } catch (e) { setError(e as Failure); setBusy(false); }
  }

  return <div className="stack" style={{ display: "grid", gap: "1.75rem" }}>
    <div style={{ maxWidth: "32rem" }}><label htmlFor="title">Job name</label><input id="title" maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Rear extension, first fix" /></div>

    <section><h2>Your quotes</h2>
      <div className="stack">
        {entries.map((e) => <EntryCard key={e.id} e={e} onQuote={(quote) => patch(e.id, { quote })} onPage={(f) => read(e.id, f)} onRemove={() => setEntries((all) => all.filter((x) => x.id !== e.id))} />)}
        {entries.length + picked.length < site.maxQuotes && <div className={`drop${over ? " over" : ""}`} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); addQuotes([...e.dataTransfer.files]); }}>
          <h3>{entries.length ? "Add another quote" : "Add your first quote"}</h3>
          <p>One PDF or photo for each merchant. You can choose several at once.</p>
          <FileButton multiple onFiles={addQuotes}>Choose files or take a photo</FileButton>
          <details style={{ marginTop: "1rem" }}><summary>Paste a quote as text instead</summary>
            <label htmlFor="paste" style={{ marginTop: ".75rem" }}>Quote text</label><textarea id="paste" maxLength={30000} value={paste} onChange={(e) => setPaste(e.target.value)} />
            <button className="btn plain" style={{ marginTop: ".5rem" }} disabled={!paste.trim()} onClick={() => { addQuotes([paste]); setPaste(""); }}>Add this quote</button></details>
        </div>}
      </div></section>

    <section><h2>Saved prices</h2>
      {options.length ? <fieldset className="picks"><legend className="soft">Tick any you want priced against your materials list.</legend>
        {options.map((o) => <label key={o.key}><input type="checkbox" checked={picked.includes(o.key)} disabled={!picked.includes(o.key) && picked.length + entries.length >= site.maxQuotes} onChange={(e) => setPicked((p) => (e.target.checked ? [...p, o.key] : p.filter((k) => k !== o.key)))} /><span>{o.label}<span className="soft small"> {o.note}</span></span></label>)}</fieldset>
        : <p className="soft">Save the price lists your merchants send you, and you can compare them without asking for a quote each time.</p>}
      <p style={{ marginTop: ".75rem" }}><Link href="/app/prices">{options.length ? "Manage my trade prices" : "Add a trade price list"}</Link></p></section>

    <section><h2>Your materials list {picked.length ? "" : "(optional)"}</h2>
      {list ? <EntryCard e={list} isList onQuote={(quote) => patch(list.id, { quote })} onPage={(f) => read(list.id, f)} onRemove={() => setList(null)} />
        : <div className="drop"><p>Add the list you sent out and we will show what each merchant missed. Saved prices are looked up from it too.</p>
          <label htmlFor="list">One item per line, with quantities</label><textarea id="list" maxLength={30000} value={listText} onChange={(e) => setListText(e.target.value)} placeholder={"2000 red multi facing bricks\n60 m2 100mm dense block 7N"} />
          <div className="rowline" style={{ marginTop: ".6rem" }}><button className="btn plain" disabled={!listText.trim()} onClick={() => addList(listText)}>Add this list</button><FileButton plain onFiles={(f) => f[0] && addList(f[0])}>Upload a list</FileButton></div></div>}</section>

    <div>{error && <p className="msg bad" role="alert">{error.message} {error.limit && <Link href="/pricing">See plans</Link>}</p>}
      {busy ? <p className="busy" role="status">Matching items across your quotes. This can take a minute.</p>
        : <div className="rowline"><button className="btn" disabled={!!why} onClick={go}>Compare quotes</button><span className="soft" role="status">{why}</span></div>}</div>
  </div>;
}

export function FileButton({ children, onFiles, multiple, plain, accept = "application/pdf,image/*" }: { children: React.ReactNode; onFiles: (f: File[]) => void; multiple?: boolean; plain?: boolean; accept?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  return <><button type="button" className={plain ? "btn plain" : "btn"} onClick={() => ref.current?.click()}>{children}</button>
    <input ref={ref} type="file" hidden multiple={multiple} accept={accept} onChange={(e) => { onFiles([...(e.target.files ?? [])]); e.target.value = ""; }} /></>;
}

/** Keeps what is being typed, so "1." is not wiped before the 5 arrives. */
export function Num({ value, onChange, label, id }: { value: number | null; onChange: (n: number | null) => void; label?: string; id?: string }) {
  const [draft, setDraft] = useState<string | null>(null);
  return <input id={id} inputMode="decimal" aria-label={label} value={draft ?? value ?? ""} onChange={(e) => {
    const t = e.target.value.replace(/[£,\s]/g, "");
    if (!/^\d*\.?\d*$/.test(t)) return;
    setDraft(t); onChange(t === "" || t === "." ? null : Number(t));
  }} onBlur={() => setDraft(null)} />;
}

function EntryCard({ e, isList, onQuote, onPage, onRemove }: { e: Entry; isList?: boolean; onQuote: (q: Quote) => void; onPage: (f: File) => void; onRemove: () => void }) {
  const q = e.quote;
  const top = <div className="rowline between" style={{ marginBottom: ".75rem" }}><h3 style={{ margin: 0, overflowWrap: "anywhere" }}>{isList ? "Materials list" : q?.supplier || e.label}</h3><button className="linkbtn danger" onClick={onRemove}>Remove<span className="sr"> {q?.supplier || e.label}</span></button></div>;
  if (!q) return <div className="quote">{top}{e.reading ? <p className="busy" role="status">Reading {isList ? "your list" : e.label}. A long quote can take a minute.</p> : <p className="msg bad" role="alert" style={{ margin: 0 }}>{e.error}</p>}</div>;

  const set = (p: Partial<Quote>) => onQuote({ ...q, ...p });
  const edit = (id: string, p: Partial<Line>) => set({ lines: q.lines.map((l) => {
    if (l.id !== id) return l;
    const n = { ...l, ...p };
    // Keep the three figures in step with whichever one was typed.
    if (("qty" in p || "unitPrice" in p) && n.qty !== null && n.unitPrice !== null) n.lineTotal = round2(n.qty * n.unitPrice);
    if ("unitPrice" in p && n.unitPrice === null) n.lineTotal = null;
    if ("lineTotal" in p && n.qty) n.unitPrice = n.lineTotal === null ? null : Math.round((n.lineTotal / n.qty) * 1e4) / 1e4;
    return n;
  }) });
  const gap = isList ? null : totalGap(q);
  const odd = isList ? 0 : q.lines.filter(lineDoesNotAdd).length;
  const noPrice = isList ? 0 : q.lines.filter((l) => l.unitPrice === null && l.lineTotal === null).length;
  return <div className="quote">{top}
    <p className="soft small">Check this against the original and correct anything that is wrong.</p>
    {!!gap && <p className="msg warn">These lines come to {gbp(Math.abs(gap))} {gap > 0 ? "more" : "less"} than the total printed on the quote. Check for a missing or misread line.</p>}
    {odd > 0 && <p className="msg warn">{odd === 1 ? "1 line does" : `${odd} lines do`} not add up. Look at the highlighted {odd === 1 ? "line" : "lines"}.</p>}
    {noPrice > 0 && <p className="msg warn">{noPrice === 1 ? "1 item has" : `${noPrice} items have`} no price.</p>}
    {!isList && <div className="fields">
      <div><label htmlFor={`s-${e.id}`}>Merchant</label><input id={`s-${e.id}`} maxLength={80} value={q.supplier} onChange={(x) => set({ supplier: x.target.value })} /></div>
      <div><label htmlFor={`v-${e.id}`}>VAT</label><select id={`v-${e.id}`} value={q.vat} onChange={(x) => set({ vat: x.target.value as Quote["vat"] })}><option value="ex">Not included</option><option value="inc">Included</option><option value="unknown">Not clear</option></select></div>
      <div><label htmlFor={`d-${e.id}`}>Delivery (£)</label><Num id={`d-${e.id}`} value={q.delivery} onChange={(n) => set({ delivery: n })} /></div></div>}
    <div className="scroll"><table className="edit"><thead><tr><th>Item</th><th className="n">Quantity</th><th className="u">Unit</th>{!isList && <><th className="n">Unit price</th><th className="n">Line total</th></>}<th className="x"><span className="sr">Remove</span></th></tr></thead>
      <tbody>{q.lines.map((l) => <tr key={l.id} className={!isList && lineDoesNotAdd(l) ? "odd" : undefined}>
        <td><input aria-label="Item" maxLength={400} value={l.description} onChange={(x) => edit(l.id, { description: x.target.value })} /></td>
        <td className="n" data-label="Quantity"><Num label="Quantity" value={l.qty} onChange={(n) => edit(l.id, { qty: n })} /></td>
        <td className="u" data-label="Unit"><input aria-label="Unit" maxLength={40} value={l.unit} onChange={(x) => edit(l.id, { unit: x.target.value })} /></td>
        {!isList && <><td className="n" data-label="Unit price"><Num label="Unit price" value={l.unitPrice} onChange={(n) => edit(l.id, { unitPrice: n })} /></td>
          <td className="n" data-label="Line total"><Num label="Line total" value={l.lineTotal} onChange={(n) => edit(l.id, { lineTotal: n })} /></td></>}
        <td className="x"><button className="xbtn" aria-label={`Remove ${l.description || "item"}`} onClick={() => set({ lines: q.lines.filter((x) => x.id !== l.id) })}>×</button></td></tr>)}</tbody></table></div>
    {e.error && <p className="msg bad" role="alert" style={{ marginTop: ".75rem" }}>{e.error}</p>}
    <div className="rowline" style={{ marginTop: ".75rem" }}>{e.reading ? <p className="busy" role="status">Reading the next page.</p> : <><FileButton plain onFiles={(f) => f[0] && onPage(f[0])}>Add another page</FileButton>
      <button className="btn plain" onClick={() => set({ lines: [...q.lines, { id: newId("l"), description: "", qty: 1, unit: "each", unitPrice: null, lineTotal: null }] })}>Add an item</button></>}</div>
  </div>;
}
