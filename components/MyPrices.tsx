"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Discount } from "@/lib/discount";
import { day, gbpUnit, num, per } from "@/lib/format";
import type { SavedList } from "@/lib/prices";
import { guess, toItems, type Cols, type Item } from "@/lib/sheet-import";
import type { Quote } from "@/lib/types";
import { FileButton, Num, post, prepare } from "./NewComparison";

type Draft = { file: string; merchant: string; vat: "ex" | "inc" | ""; valid: string } & ({ kind: "sheet"; rows: unknown[][]; header: number; cols: Cols } | { kind: "read"; items: (Item | (Omit<Item, "price"> & { price: number | null }))[] });
type Props = { canRead: boolean; lists: SavedList[]; discounts: Discount[]; merchants: string[]; categories: { merchant: string; category: string }[] };

async function readSheet(f: File): Promise<unknown[][]> {
  if (/\.xlsx$/i.test(f.name)) { const { readSheet: read } = await import("read-excel-file/browser"); return (await read(f)) as unknown[][]; }
  const { default: Papa } = await import("papaparse");
  return Papa.parse<string[]>((await f.text()).replace(/^\ufeff/, ""), { skipEmptyLines: true }).data;
}

export function MyPrices({ canRead, lists, discounts, merchants, categories }: Props) {
  const router = useRouter();
  const [d, setD] = useState<Draft | null>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const [disc, setDisc] = useState<{ merchant: string; category: string; percent: number | null }>({ merchant: merchants[0] ?? "", category: "", percent: null });
  const [asking, setAsking] = useState("");

  async function run(label: string, f: () => Promise<void>) {
    setBusy(label); setError(""); setDone("");
    try { await f(); } catch (e) { setError((e as Error).message || "That did not work. Try again."); } finally { setBusy(""); }
  }
  async function send(url: string, method: string, body?: unknown) {
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined }).catch(() => { throw new Error("The connection dropped. Try again."); });
    if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? "That did not work. Try again.");
    router.refresh();
  }
  const open = (f?: File) => f && run(`Reading ${f.name}.`, async () => {
    const base = { file: f.name, merchant: "", vat: "" as const, valid: "" };
    if (/\.xls$/i.test(f.name)) throw new Error("That is an old Excel format. Open it and save it as .xlsx or .csv first.");
    if (/\.(xlsx|csv|tsv|txt)$/i.test(f.name)) {
      let rows: unknown[][];
      try { rows = await readSheet(f); } catch { throw new Error("We could not open that spreadsheet. Save it again as .xlsx or .csv and retry."); }
      if (!rows.length) throw new Error("That spreadsheet is empty.");
      setD({ ...base, kind: "sheet", rows, ...guess(rows) }); return;
    }
    const body = new FormData(); body.set("file", await prepare(f), f.name);
    const { quote } = (await post("/api/read", { body })) as { quote: Quote };
    setD({ ...base, merchant: quote.supplier.slice(0, 60), vat: quote.vat === "unknown" ? "" : quote.vat, kind: "read", items: quote.lines.map((l) => ({ code: "", name: l.description.slice(0, 300), unit: l.unit, price: l.unitPrice })) });
  });

  const parsed = d?.kind === "sheet" ? toItems(d.rows, d.header, d.cols) : null;
  const items: Item[] = d?.kind === "read" ? d.items.filter((i): i is Item => i.price !== null && i.price > 0 && !!i.name.trim()) : parsed?.items ?? [];
  const width = d?.kind === "sheet" ? Math.max(...d.rows.slice(0, 50).map((r) => r.length)) : 0;
  const colName = (i: number) => (d?.kind === "sheet" && d.header >= 0 && String(d.rows[d.header][i] ?? "").trim()) || `Column ${i + 1}`;
  const why = !d ? "" : !d.merchant.trim() ? "Enter the merchant." : !d.vat ? "Say whether prices include VAT." : !items.length ? "Choose the item and price columns." : items.length > 10_000 ? "That is over 10,000 items. Split it into smaller lists." : "";
  const save = () => d && run("Saving your price list.", async () => {
    await send("/api/price-lists", "POST", { merchant: d.merchant, vat: d.vat, validUntil: d.valid || null, items });
    setDone(`Saved ${num(items.length)} prices from ${d.merchant}.`); setD(null);
  });

  return <div style={{ display: "grid", gap: "2rem" }}>
    <div aria-live="polite">{error && <p className="msg bad" role="alert">{error}</p>}{done && <p className="msg">{done}</p>}{busy && <p className="busy">{busy}</p>}</div>
    <section><h2>Price lists</h2>
      {lists.length > 0 && <ul className="found">{lists.map((l) => <li key={l.id}><h3>{l.merchant}</h3><div className="offer"><span className="soft">{num(l.items)} {l.items === 1 ? "item" : "items"}, added {day(l.created_at)}{l.valid_until && (l.valid_until < new Date().toISOString().slice(0, 10) ? `. Expired ${day(l.valid_until)}` : `. Valid until ${day(l.valid_until)}`)}</span>
        {asking === l.id ? <span className="rowline"><button className="linkbtn danger" disabled={!!busy} onClick={() => run("Deleting.", () => send(`/api/price-lists/${l.id}`, "DELETE"))}>Delete for good</button><button className="linkbtn" onClick={() => setAsking("")}>Keep it</button></span>
          : <button className="linkbtn danger" onClick={() => setAsking(l.id)}>Delete<span className="sr"> {l.merchant}</span></button>}</div></li>)}</ul>}
      {!d ? <div className="drop"><h3>Add a price list</h3><p>Use the Excel or CSV file your merchant sent, {canRead ? "a PDF or a photo. A spreadsheet is the most accurate, and best for long lists." : "with one item on each row. Reading PDFs and photos is coming soon."}</p>
        <FileButton accept={canRead ? ".xlsx,.xls,.csv,.tsv,application/pdf,image/*" : ".xlsx,.xls,.csv,.tsv"} onFiles={(f) => open(f[0])}>Choose a price list</FileButton></div>
        : <div className="quote"><div className="rowline between"><h3 style={{ overflowWrap: "anywhere" }}>{d.file}</h3><button className="linkbtn danger" onClick={() => setD(null)}>Cancel</button></div>
          <div className="fields">
            <div><label htmlFor="pm">Merchant</label><input id="pm" list="known" maxLength={60} value={d.merchant} onChange={(e) => setD({ ...d, merchant: e.target.value })} /><datalist id="known">{merchants.map((m) => <option key={m} value={m} />)}</datalist></div>
            <div><label htmlFor="pv">VAT</label><select id="pv" value={d.vat} onChange={(e) => setD({ ...d, vat: e.target.value as Draft["vat"] })}><option value="" disabled>Choose</option><option value="ex">Not included</option><option value="inc">Included</option></select></div>
            <div><label htmlFor="pd">Valid until</label><input id="pd" type="date" value={d.valid} onChange={(e) => setD({ ...d, valid: e.target.value })} /></div></div>
          {d.kind === "sheet" ? <>
            <div className="fields cols">{([["name", "Item column"], ["price", "Your price column"], ["unit", "Unit column"], ["code", "Code column"]] as const).map(([k, label]) => <div key={k}><label htmlFor={`c-${k}`}>{label}</label>
              <select id={`c-${k}`} value={d.cols[k]} onChange={(e) => setD({ ...d, cols: { ...d.cols, [k]: Number(e.target.value) } })}><option value={-1}>{k === "name" || k === "price" ? "Choose" : "None"}</option>{Array.from({ length: width }, (_, i) => <option key={i} value={i}>{colName(i)}</option>)}</select></div>)}</div>
            {items.length > 0 && <><p>{num(items.length)} prices found{parsed!.skipped > 0 && `. ${num(parsed!.skipped)} ${parsed!.skipped === 1 ? "row without a price was" : "rows without a price were"} skipped`}. Check the first few are right.</p>
              <table className="edit"><tbody>{items.slice(0, 6).map((i, n) => <tr key={n}><td>{i.name}</td><td>{gbpUnit(i.price)} {per(i.unit)}</td></tr>)}</tbody></table></>}
          </> : <><p className="soft small">Check this against the original and correct anything that is wrong. Items without a price are not saved.</p>
            <table className="edit"><thead><tr><th>Item</th><th className="u">Unit</th><th className="n">Price for one</th><th className="x" /></tr></thead><tbody>{d.items.map((i, n) => { const set = (p: object) => setD({ ...d, items: d.items.map((x, m) => (m === n ? { ...x, ...p } : x)) }); return <tr key={n}>
              <td><input aria-label="Item" maxLength={300} value={i.name} onChange={(e) => set({ name: e.target.value })} /></td><td className="u" data-label="Unit"><input aria-label="Unit" maxLength={40} value={i.unit} onChange={(e) => set({ unit: e.target.value })} /></td>
              <td className="n" data-label="Price for one"><Num label="Price for one" value={i.price} onChange={(price) => set({ price })} /></td><td className="x"><button className="xbtn" aria-label={`Remove ${i.name}`} onClick={() => setD({ ...d, items: d.items.filter((_, m) => m !== n) })}>×</button></td></tr>; })}</tbody></table></>}
          <div className="rowline" style={{ marginTop: "1rem" }}><button className="btn" disabled={!!why || !!busy} onClick={save}>Save price list</button><span className="soft">{why}</span></div>
        </div>}</section>

    <section><h2>Your discounts</h2>
      <p>If you know the percentage a merchant gives you, enter it and it will be taken off their website prices. You can set a different one for each type of product. This is an estimate, so use a price list where you have one.</p>
      {discounts.length > 0 && <ul className="found">{discounts.map((x) => <li key={x.merchant + x.category}><div className="offer"><span><strong>{x.percent}%</strong> off {x.category || "everything"} at {x.merchant}</span><button className="linkbtn danger" disabled={!!busy} onClick={() => run("Removing.", () => send("/api/discounts", "DELETE", { merchant: x.merchant, category: x.category }))}>Remove<span className="sr"> {x.merchant} {x.category}</span></button></div></li>)}</ul>}
      {merchants.length ? <div className="quote"><div className="fields">
        <div><label htmlFor="dm">Merchant</label><select id="dm" value={disc.merchant} onChange={(e) => setDisc({ ...disc, merchant: e.target.value, category: "" })}>{merchants.map((m) => <option key={m}>{m}</option>)}</select></div>
        <div><label htmlFor="dc">On</label><select id="dc" value={disc.category} onChange={(e) => setDisc({ ...disc, category: e.target.value })}><option value="">Everything</option>{categories.filter((c) => c.merchant === disc.merchant).map((c) => <option key={c.category}>{c.category}</option>)}</select></div>
        <div><label htmlFor="dp">Discount (%)</label><Num id="dp" value={disc.percent} onChange={(percent) => setDisc({ ...disc, percent })} /></div></div>
        <button className="btn" disabled={!disc.percent || disc.percent >= 100 || !!busy} onClick={() => run("Saving.", async () => { await send("/api/discounts", "POST", disc); setDisc({ ...disc, percent: null }); setDone("Discount saved."); })}>Save discount</button></div>
        : <p className="msg warn">Discounts can be added once a merchant’s website prices are connected.</p>}</section>
  </div>;
}
