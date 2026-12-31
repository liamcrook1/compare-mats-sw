"use client";
import { useState } from "react";
import { gbp } from "@/lib/format";
import { guide } from "@/lib/guide";
import { verdict } from "@/lib/joblist";
import { Num } from "./Num";
/** Compares one quoted price with the typical range. Nothing typed here is sent anywhere. */
export function QuoteCheck({ id }: { id: string }) {
  const g = guide(id), [price, setPrice] = useState<number | null>(null), [vat, setVat] = useState<"ex" | "inc">("ex");
  const v = price ? verdict(price, vat, g) : null, unit = g.unit === "each" ? "each" : `per ${g.unit}`;
  const said = { below: "That is below the typical range. Check it is the same size and grade, then it looks a good price.", typical: "That is within the typical range.", above: "That is above the typical range. Check the size, grade and quantity, then ask if they can do better." };
  return <section className="card quotecheck"><h2>Been quoted a price?</h2><div className="calcfields"><div><label htmlFor="qc">Price {unit} (£)</label><Num id="qc" value={price} onChange={setPrice} /></div><div><label htmlFor="qv">Is that with VAT?</label><select id="qv" value={vat} onChange={(e) => setVat(e.target.value as "ex" | "inc")}><option value="ex">Without VAT</option><option value="inc">With VAT</option></select></div></div>
    <p role="status" className={v ? `msg ${v === "above" ? "warn" : ""}` : "soft"}>{v ? said[v] : "Type it in to see how it compares."}{v && g.vat === "inc" && vat === "ex" && ` With VAT it is ${gbp(price! * 1.2)}.`}</p></section>;
}
