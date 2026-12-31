"use client";
import { useEffect, useState } from "react";
import { mapLink, suppliers, tidyPostcode } from "@/lib/nearby";
/** The postcode stays on the visitor's own device. It is only passed on if they open a map link. */
export function NearMe() {
  const [text, setText] = useState("");
  useEffect(() => { try { setText(localStorage.getItem("postcode") ?? ""); } catch {} }, []);
  const place = tidyPostcode(text);
  const change = (t: string) => { setText(t); try { const p = tidyPostcode(t); if (p) localStorage.setItem("postcode", p); else if (!t) localStorage.removeItem("postcode"); } catch {} };
  return <div className="near"><div className="nearbox"><label htmlFor="near">Your postcode</label><input id="near" autoComplete="postal-code" maxLength={9} placeholder="BA20 1TN" value={text} onChange={(e) => change(e.target.value)} aria-describedby="nearhint" />
    <span id="nearhint" className="soft small" role="status">{text && !place ? "Enter a UK postcode, or just the first half." : place ? `Tap one to see it on the map near ${place}.` : "The first half is enough."}</span></div>
    <ul>{suppliers.map((s) => <li key={s.name}>{place ? <a href={mapLink(s.find, place)} target="_blank" rel="nofollow noopener">{s.name}</a> : <span>{s.name}</span>}</li>)}</ul></div>;
}
