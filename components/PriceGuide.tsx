"use client";
import Link from "next/link";
import { useState } from "react";
import { VAT_RATE } from "@/lib/compare";
import { gbp } from "@/lib/format";
import { guides, trades, type Trade } from "@/lib/guide";
import { Sources } from "./GuideNote";
import { Picture } from "./Pictures";

export function PriceGuide() {
  const [text, setText] = useState(""), [trade, setTrade] = useState<Trade | "">(""), [ex, setEx] = useState(false);
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = guides.filter((g) => (!trade || g.trade === trade) && words.every((w) => `${g.name} ${g.trade} ${g.words.flat().join(" ")}`.toLowerCase().includes(w)));
  return <div className="pricelist">
    <div className="pricetools"><div><label htmlFor="pf">Filter the list</label><input id="pf" type="search" maxLength={60} placeholder="Plasterboard, fence, cable" value={text} onChange={(e) => setText(e.target.value)} /></div>
      <div><label htmlFor="pt">Trade</label><select id="pt" value={trade} onChange={(e) => setTrade(e.target.value as Trade | "")}><option value="">All trades</option>{trades.map((t) => <option key={t}>{t}</option>)}</select></div>
      <div><label htmlFor="px">Show prices</label><select id="px" value={ex ? "ex" : "inc"} onChange={(e) => setEx(e.target.value === "ex")}><option value="inc">With VAT</option><option value="ex">Without VAT</option></select></div></div>
    <p role="status" className="soft small">{shown.length ? `${shown.length} ${shown.length === 1 ? "price" : "prices"}` : "Nothing matches. Try one word, or search the stores above."}</p>
    {trades.map((t) => { const list = shown.filter((g) => g.trade === t); return list.length > 0 && <section key={t}><h3>{t}</h3><table className="typical"><thead className="sr"><tr><th scope="col">Material</th><th scope="col">Typical price</th><th scope="col">Source</th></tr></thead><tbody>{list.map((g) => { const d = ex && g.vat === "inc" ? 1 + VAT_RATE : 1; return <tr key={g.id}>
      <th scope="row"><Link href={`/prices/${g.id}`}><Picture kind={g.kind} /><span>{g.name}</span></Link></th><td>{gbp(g.low / d)} to {gbp(g.high / d)} <span className="soft">per {g.unit === "each" ? "item" : g.unit}</span>{g.vat === "unstated" && <span className="soft small">VAT basis not stated</span>}</td><td className="soft small"><Sources g={g} /></td></tr>; })}</tbody></table></section>; })}
  </div>;
}
