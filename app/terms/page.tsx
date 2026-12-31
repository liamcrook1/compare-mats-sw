import type { Metadata } from "next";
import { site } from "@/lib/config";
import { hasPayments } from "@/lib/env";
export const metadata: Metadata = { title: "Terms" };
export default function Page() {
  return <div className="prose page"><h1>Terms</h1>
    <p>{site.businessName ? `These terms are between you and ${site.businessName}${site.businessAddress ? `, ${site.businessAddress}` : ""}.` : <strong>Business details to be added before launch.</strong>}</p>
    <h2>What the site does</h2><p>{site.name} compares quotes and price lists you upload with each other and with website prices supplied by merchants who take part. It does not sell materials. We may earn a commission if you buy through a link to a merchant.</p>
    <h2>Check before you order</h2><p>Quotes are read and matched by AI, which can make mistakes. Check the items, quantities and prices against the original quotes, and confirm them with the merchant, before you order or price a job.</p>
    <h2>Typical prices and quantities</h2><p>Typical prices come from published guides and price lists, and quantities use standard sizes. They are a starting point, not a quote or an offer from any store. Check sizes, prices and the right concrete mix for your job before you order.</p>
    <h2>Your account</h2><p>Keep your password to yourself, and only upload quotes and price lists you are allowed to share. Check first if a merchant has marked your prices as confidential. We may close accounts that misuse the site or try to get around its limits.</p>
    <h2>Paid plans</h2><p>{hasPayments() ? `Pro costs ${site.proPriceLabel} a month and Premium costs ${site.premiumPriceLabel} a month. Both renew until you cancel.` : "Paid plans are not available yet. When they are, the price will be shown before you pay, and the plan will renew monthly until you cancel."} Cancel from your account page and your plan runs to the end of the month you have paid for. If we change the price, we will tell you before it affects you.</p>
    <h2>If something goes wrong</h2><p>Nothing in these terms takes away rights you have by law. We provide the site with reasonable care, but cannot promise it will always be available.</p>
    <h2>Law</h2><p>The law of England and Wales applies.</p>
  </div>;
}
