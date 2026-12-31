import type { Metadata } from "next";
import Link from "next/link";
import { manageBilling, startPlan } from "../actions";
import { Submit } from "@/components/Submit";
import { getAccount } from "@/lib/account";
import { site } from "@/lib/config";
import { hasAccounts, hasAi, hasPayments } from "@/lib/env";
import { getUser } from "@/lib/supabase/server";
export const metadata: Metadata = { title: "Pricing" };
export default async function Page() {
  const user = await getUser();
  const open = hasAccounts(), reads = open && hasAi(), paid = open && hasPayments();
  const plan = user ? (await getAccount(user.id)).plan : "free";
  const list = (p: { comparisons: number; reads: number }) => <ul className="checks">
    <li>{p.comparisons} comparisons a month</li><li>Read up to {p.reads} quotes, lists or pages a month</li><li>Up to {site.maxQuotes} merchants in each comparison</li><li>Saved comparisons and spreadsheet download</li></ul>;
  return <div className="wrap page">
    <h1>Pricing</h1>
    <div className="plans">
      <section className="plan"><h2>Free</h2><p className="price">{open ? "£0" : "Coming soon"}</p>{open && !reads ? <><ul className="checks"><li>Save your trade price lists and discounts</li><li>Ask all your merchants in one message</li></ul><p className="soft">Coming soon: upload quotes and we read and compare them for you.</p></> : list(site.free)}{open && !user && <Link className="btn plain" href="/signup">Create a free account</Link>}</section>
      {([["pro", "Pro", site.proPriceLabel, site.pro], ["premium", "Premium", site.premiumPriceLabel, site.premium]] as const).map(([id, name, label, limits]) => <section key={id} className={id === "pro" ? "plan pro" : "plan"}><h2>{name}</h2><p className="price">{paid ? <>{label} <span>a month</span></> : "Coming soon"}</p>{list(limits)}
        {!paid ? null : plan === id ? <p><strong>This is your plan.</strong> <Link href="/account">Manage it</Link></p>
          : plan !== "free" ? <form action={manageBilling}><Submit className="btn plain">Change plan</Submit></form>
          : user ? <form action={startPlan}><input type="hidden" name="plan" value={id} /><Submit>{`Choose ${name}`}</Submit></form> : <Link className="btn" href="/signup">Create an account first</Link>}
        {paid && <p className="soft small" style={{ margin: "1rem 0 0" }}>Renews monthly. Cancel any time and keep {name} until the end of the month you paid for.</p>}</section>)}
    </div>
  </div>;
}
