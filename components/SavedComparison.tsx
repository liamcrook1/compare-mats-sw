"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toCsv } from "@/lib/csv";
import type { ComparisonData } from "@/lib/types";
import { Sheet } from "./Sheet";

export function SavedComparison({ id, title, initial }: { id: string; title: string; initial: ComparisonData }) {
  const [data, setData] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [asking, setAsking] = useState(false);
  const router = useRouter();

  async function send(method: "PATCH" | "DELETE", body?: unknown) {
    setBusy(true); setError("");
    try {
      const res = await fetch(`/api/comparisons/${id}`, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      return json;
    } catch (e) {
      setError(e instanceof Error && !(e instanceof TypeError) ? e.message : "That change was not saved. Check your connection and try again.");
    } finally { setBusy(false); }
  }
  const act = async (a: unknown) => { const r = await send("PATCH", a); if (r) setData(r.data); };
  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([toCsv(data)], { type: "text/csv" }));
    a.download = `${title.replace(/[^\p{L}\d _-]/gu, "").trim() || "comparison"}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  return <div className="wrap page">
    <p className="noprint"><Link href="/app">All comparisons</Link></p>
    <div className="rowline between" style={{ marginBottom: "1.25rem" }}><h1 style={{ margin: 0, overflowWrap: "anywhere" }}>{title}</h1>
      <div className="rowline noprint"><button className="btn plain" onClick={download}>Download spreadsheet</button><button className="btn plain" onClick={() => window.print()}>Print</button></div></div>
    {error && <p className="msg bad" role="alert">{error}</p>}
    <Sheet data={data} onAction={act} busy={busy} />
    <section className="noprint" style={{ marginTop: "2rem" }}>
      {data.quotes.some((q) => !q.saved) && <h2>VAT on each quote</h2>}
      <div className="plans">{data.quotes.filter((q) => !q.saved).map((q) => <div key={q.id}><label htmlFor={`v-${q.id}`}>{q.supplier}</label>
        <select id={`v-${q.id}`} value={q.vat} disabled={busy} onChange={(e) => act({ type: "vat", quoteId: q.id, vat: e.target.value })}>
          {q.vat === "unknown" && <option value="unknown" disabled>Not clear on the quote</option>}<option value="ex">Prices exclude VAT</option><option value="inc">Prices include VAT</option></select></div>)}</div>
      <div className="rowline" style={{ marginTop: "2rem" }}>{asking ? <><span>Delete this comparison for good?</span>
        <button className="btn stop" disabled={busy} onClick={async () => { if (await send("DELETE")) { router.push("/app"); router.refresh(); } }}>Delete</button><button className="btn plain" onClick={() => setAsking(false)}>Keep it</button></>
        : <button className="linkbtn danger" onClick={() => setAsking(true)}>Delete this comparison</button>}</div>
    </section>
  </div>;
}
