import type { Metadata } from "next";
import { MyPrices } from "@/components/MyPrices";
import { hasAi } from "@/lib/env";
import { categories, myDiscounts, myLists, websiteMerchants } from "@/lib/prices";
import { requireUser } from "@/lib/supabase/server";
export const metadata: Metadata = { title: "My trade prices" };
export default async function Page() {
  const user = await requireUser();
  const [lists, discounts, merchants, cats] = await Promise.all([myLists(user.id), myDiscounts(user.id), websiteMerchants(), categories()]);
  return <div className="wrap page"><h1>My trade prices</h1><p>Only you can see these. They are never shown to other customers or to merchants.</p>
    <MyPrices canRead={hasAi()} lists={lists} discounts={discounts} merchants={merchants.map((m) => m.merchant)} categories={cats} /></div>;
}
