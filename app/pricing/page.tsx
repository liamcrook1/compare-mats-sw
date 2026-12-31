import type { Metadata } from "next";
import Link from "next/link";
import { startPro } from "../actions";
import { Submit } from "@/components/Submit";
import { getAccount } from "@/lib/account";
import { site } from "@/lib/config";
import { getUser } from "@/lib/supabase/server";
export const metadata: Metadata = { title: "Pricing" };
export default async function Page() {
  const user = await getUser();
  const pro = user ? (await getAccount(user.id)).pro : false;
  const list = (p: { comparisons: number; reads: number }) => <ul className="checks">
    <li>{p.comparisons} comparisons a month</li><li>Read up to {p.reads} quotes, lists or pages a month</li><li>Up to {site.maxQuotes} merchants in each comparison</li><li>Saved comparisons and spreadsheet download</li></ul>;
  return <div className="wrap page">
    <h1>Pricing</h1>
    <div className="plans">
      <section className="plan"><h2>Free</h2><p className="price">£0</p>{list(site.free)}{!user && <Link className="btn plain" href="/signup">Create a free account</Link>}</section>
      <section className="plan pro"><h2>Pro</h2><p className="price">{site.proPriceLabel} <span>a month</span></p>{list(site.pro)}
        {pro ? <p><strong>This is your plan.</strong> <Link href="/account">Manage it</Link></p> : user ? <form action={startPro}><Submit>Upgrade to Pro</Submit></form> : <Link className="btn" href="/signup">Create an account to upgrade</Link>}
        <p className="soft small" style={{ margin: "1rem 0 0" }}>Renews monthly. Cancel any time and keep Pro until the end of the month you paid for.</p></section>
    </div>
  </div>;
}
