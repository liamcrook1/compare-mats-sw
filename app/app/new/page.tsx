import type { Metadata } from "next";
import Link from "next/link";
import { NewComparison } from "@/components/NewComparison";
import { getAccount } from "@/lib/account";
import { hasAi } from "@/lib/env";
import { myLists, websiteMerchants } from "@/lib/prices";
import { requireUser } from "@/lib/supabase/server";
export const metadata: Metadata = { title: "New comparison" };
export default async function Page() {
  const user = await requireUser();
  if (!hasAi()) return <div className="narrow page"><h1>Uploading quotes is coming soon</h1><p>Until then, type your quotes into a job list. It shows who is cheapest for each item and in total.</p><div className="rowline"><Link className="btn" href="/list">Start a job list</Link><Link className="btn plain" href="/app/prices">Save my trade prices</Link></div></div>;
  const [a, lists, merchants] = await Promise.all([getAccount(user.id), myLists(user.id), websiteMerchants()]);
  return <div className="wrap page"><h1>New comparison</h1>
    {a.comparisonsLeft > 0 ? <NewComparison lists={lists} merchants={merchants} /> : <p className="msg warn">You have used all {a.limits.comparisons} comparisons for this month. {a.plan !== "premium" && <Link href="/pricing">Upgrade for more</Link>}</p>}</div>;
}
