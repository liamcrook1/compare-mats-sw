import type { Metadata } from "next";
import Link from "next/link";
import { getAccount } from "@/lib/account";
import { hasAi } from "@/lib/env";
import { day } from "@/lib/format";
import { requireUser, userClient } from "@/lib/supabase/server";
export const metadata: Metadata = { title: "My comparisons" };
export default async function Page() {
  const user = await requireUser();
  const [account, jobs] = await Promise.all([getAccount(user.id),
    (await userClient()).from("comparisons").select("id, title, created_at").order("created_at", { ascending: false }).limit(200)]);
  if (jobs.error) throw jobs.error;
  if (!hasAi() && !jobs.data.length) return <div className="wrap page"><h1>Your account</h1>
    <ul className="jobs"><li><Link href="/app/prices"><strong>My trade prices</strong><span className="soft">Save price lists and discounts only you can see</span></Link></li><li><Link href="/app/ask"><strong>Ask my merchants</strong><span className="soft">One message to all your branches</span></Link></li><li><Link href="/list"><strong>Job list</strong><span className="soft">Compare quotes you type in, and quote your customer</span></Link></li></ul>
    <p className="soft" style={{ marginTop: "1.25rem" }}>Uploading quotes as PDFs or photos is coming soon. Your finished comparisons will be saved here.</p></div>;
  return <div className="wrap page">
    <div className="rowline between" style={{ marginBottom: "1.25rem" }}><h1 style={{ margin: 0 }}>My comparisons</h1>{hasAi() && account.comparisonsLeft > 0 && <Link className="btn" href="/app/new">New comparison</Link>}</div>
    {account.comparisonsLeft === 0 ? <p className="msg warn">You have used all {account.limits.comparisons} comparisons for this month. {account.plan !== "premium" && <Link href="/pricing">Upgrade for more</Link>}</p>
      : <p className="soft">{account.comparisonsLeft} of {account.limits.comparisons} left this month.</p>}
    {jobs.data.length ? <ul className="jobs">{jobs.data.map((j) => <li key={j.id}><Link href={`/app/c/${j.id}`}><strong>{j.title}</strong><span className="soft">{day(j.created_at)}</span></Link></li>)}</ul>
      : <div className="sheet"><h2>Nothing here yet</h2><p>Add two or more merchant quotes for the same job and your first comparison will be saved here.</p></div>}
  </div>;
}
