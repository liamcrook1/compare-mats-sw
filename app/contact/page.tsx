import type { Metadata } from "next";
import { site } from "@/lib/config";
export const metadata: Metadata = { title: "Contact" };
export default function Page() {
  return <div className="prose page"><h1>Contact</h1>
    <p>Email <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>. Tell us which page you were on and what you searched for, if it is about a problem.</p>
    <h2>Stores and merchants</h2><p>If you would like your prices shown here, or something about your store needs correcting, email the same address or see <a href="/suppliers">For suppliers</a>. We only show prices from stores that supply them to us.</p>
    <h2>Questions about an order</h2><p>We do not sell materials or handle orders. Please contact the store you bought from.</p></div>;
}
