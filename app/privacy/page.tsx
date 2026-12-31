import type { Metadata } from "next";
import { CountMe } from "@/components/Visits";
import { site } from "@/lib/config";
import { hasAccounts } from "@/lib/env";
export const metadata: Metadata = { title: "Privacy" };
export default function Page() {
  return <div className="prose page"><h1>Privacy</h1>
    <p>{site.businessName ? <>{site.businessName === site.name ? `${site.name}` : `${site.name} is run by ${site.businessName}`}{site.businessAddress && `, ${site.businessAddress}`}{site.businessName === site.name ? " is responsible for the information described here." : ", which is responsible for your information."}</> : <strong>Business details to be added before launch.</strong>}</p>
    {!hasAccounts() && <p className="msg">Accounts are not open yet. Searching for a material does not need one. The parts below about accounts apply once they open.</p>}
    <h2>What we keep</h2><p>Your email address, a protected version of your password, your saved comparisons, trade price lists, discounts and merchant contacts, and how many comparisons you make each month. If you pay, we also keep your plan and a customer reference from Stripe. We never see your card number.</p>
    <h2>When you visit</h2><p>Our hosting company keeps technical logs to run and protect the site. These can include your IP address, the page you opened and what you searched for. We do not use them to identify you or build a profile.</p>
    <h2>Counting visits</h2><p>We count visits to see which pages are useful. Vercel does this for us without cookies. It records the page, the site you came from, your rough location and the type of device and browser. It is only used for totals, not to identify you. We remove what you searched for and anything in a list link before it is sent.</p><CountMe />
    <h2>Your postcode</h2><p>If you use “Suppliers near you”, your postcode is remembered on your own device and is not sent to us. Tapping a supplier type opens Google Maps with that postcode in the search. Clear the box to remove it.</p>
    <h2>Your job lists</h2><p>Job lists, ready-made jobs and the prices, customer names and quotes you type into them are kept in your own browser and are not sent to us. A list link carries the items inside the link itself, without your prices, so anyone you send it to can read them. If you send a list by WhatsApp or email, that service handles the message.</p>
    <h2>Your trade prices</h2><p>Your price lists and discounts are private to your account. We do not show them to other customers or merchants, or use them to work out prices for anyone else. When you compare against them, the matching items are sent to Anthropic to be matched to your list.</p>
    <h2>Your quotes</h2><p>We do not keep the PDFs and photos you upload. They are sent to Anthropic, the company whose AI reads them, and we save only the items, quantities, prices and merchant name. Cover up personal details you do not need to share.</p>
    <h2>Why we use it</h2><p>We use this information to provide the service you signed up for, take payment and keep the site secure. We do not sell it, use it for advertising or show your prices to merchants or other customers.</p>
    <h2>Who handles it for us</h2><p>Supabase stores accounts and comparisons, Vercel runs the website, Resend sends sign-up and password emails, Anthropic reads quotes and Stripe takes payments. Some of them may handle information outside the UK.</p>
    <h2>How long we keep it</h2><p>Until you delete it. You can delete a comparison, or your whole account, whenever you like. Stripe keeps payment records for as long as the law requires.</p>
    <h2>Cookies</h2><p>We only use the cookies needed to keep you logged in. Counting visits does not use any. If you follow a link to a merchant or map, the partner network, the merchant or Google may set their own cookies including to record that you came from us.</p>
    <h2>Your rights</h2><p>You can ask to see, correct or delete your information{site.contactEmail ? <> by emailing <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a></> : null}. You can also complain to the <a href="https://ico.org.uk/make-a-complaint/">Information Commissioner’s Office</a>.</p>
  </div>;
}
