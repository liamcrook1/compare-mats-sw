import type { Metadata } from "next";
import { AskMerchants } from "@/components/AskMerchants";
import { hasAi } from "@/lib/env";
import { requireUser, userClient } from "@/lib/supabase/server";
export const metadata: Metadata = { title: "Ask my merchants" };
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  await requireUser();
  const q = (await searchParams).q;
  const { data, error } = await (await userClient()).from("contacts").select("id, name, email, phone").order("name");
  if (error) throw error;
  return <div className="wrap page"><h1>Ask my merchants</h1><p>Check price and stock with all your usual branches in one message, instead of ringing round. It opens in your own email, so replies come straight back to you.</p>
    <AskMerchants canRead={hasAi()} initial={data} items={typeof q === "string" ? q.slice(0, 300) : ""} /></div>;
}
