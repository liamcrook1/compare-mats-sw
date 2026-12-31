import type { Metadata } from "next";
import { Picture } from "@/components/Pictures";
import { site } from "@/lib/config";
export const metadata: Metadata = { title: "For suppliers", description: "Merchants, quarries, concrete and aggregate firms: tell us what you sell and where you deliver." };
const body = "Business name:\nWhat you sell:\nTowns or postcodes you cover:\nCollection, delivery or both:\nWebsite and phone:\n\nI can share prices as (spreadsheet, product feed, or not yet):\n";
export default function Page() {
  return <div className="wrap page"><h1>Sell building materials?</h1><p className="lead">Local merchants, quarries, concrete and aggregate firms are hard to find online. We want to fix that.</p>
    <div className="ways supply">{([["subbase", "Be found locally", "Shown to people who are pricing a job in the area you cover."], ["bricks", "Your prices, your say", "We only show prices you give us. Change or remove them when you like."], ["concrete", "No paying to be first", "Results are ordered by price, never by who pays."]] as const).map(([k, t, d]) => <div className="card" key={t}><Picture kind={k} /><h2>{t}</h2><p>{d}</p></div>)}</div>
    <p style={{ marginTop: "2rem" }}><a className="btn" href={`mailto:${site.contactEmail}?subject=${encodeURIComponent("Supplier for Compare Mats")}&body=${encodeURIComponent(body.replace(/\n/g, "\r\n"))}`}>Tell us about your business</a></p>
    <p className="soft small">This opens an email to {site.contactEmail}. We will reply before anything is shown.</p></div>;
}
