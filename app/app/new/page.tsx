import type { Metadata } from "next";
import Link from "next/link";
import { NewComparison } from "@/components/NewComparison";
import { getAccount } from "@/lib/account";
import { myLists, websiteMerchants } from "@/lib/prices";
import { requireUser } from "@/lib/supabase/server";
export const metadata: Metadata = { title: "New comparison" };
export default async function Page() {
  const user = await requireUser();
  const [a, lists, merchants] = await Promise.all([getAccount(user.id), myLists(user.id), websiteMerchants()]);
  return <div className="wrap page"><h1>New comparison</h1>
    {a.comparisonsLeft > 0 ? <NewComparison lists={lists} merchants={merchants} /> : <p className="msg warn">You have used all {a.limits.comparisons} comparisons for this month. {!a.pro && <Link href="/pricing">Upgrade to Pro for more</Link>}</p>}</div>;
}
