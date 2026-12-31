import "server-only";
import { site } from "./config";
import { adminClient } from "./supabase/admin";

type Kind = "read" | "comparison";
const month = () => new Date().toISOString().slice(0, 8) + "01";

export async function getAccount(userId: string) {
  const db = adminClient();
  const [account, usage] = await Promise.all([
    db.from("accounts").select("*").eq("user_id", userId).maybeSingle(),
    db.from("usage").select("kind, used").eq("user_id", userId).eq("month", month()),
  ]);
  if (account.error) throw account.error;
  if (usage.error) throw usage.error;
  const a = account.data;
  // `pro` means on any paid plan. past_due keeps access while Stripe retries the card.
  const pro = ["active", "trialing", "past_due"].includes(a?.subscription_status ?? "");
  const used = (k: Kind) => usage.data.find((u) => u.kind === k)?.used ?? 0;
  const plan = !pro ? "free" as const : a?.plan === "premium" ? "premium" as const : "pro" as const;
  const limits = site[plan];
  return {
    pro, plan, planName: { free: "Free", pro: "Pro", premium: "Premium" }[plan], limits, status: a?.subscription_status as string | null,
    customerId: (a?.stripe_customer_id ?? null) as string | null,
    paidUntil: (a?.paid_until ?? null) as string | null,
    cancels: !!a?.cancels,
    comparisonsUsed: used("comparison"),
    comparisonsLeft: Math.max(0, limits.comparisons - used("comparison")),
  };
}

export async function takeUsage(userId: string, kind: Kind): Promise<boolean> {
  const { limits } = await getAccount(userId);
  const limit = kind === "read" ? limits.reads : limits.comparisons;
  const { data, error } = await adminClient().rpc("take_usage", { p_user: userId, p_kind: kind, p_limit: limit });
  if (error) throw error;
  return data === true;
}

export async function returnUsage(userId: string, kind: Kind) {
  const { error } = await adminClient().rpc("return_usage", { p_user: userId, p_kind: kind });
  if (error) console.error("return_usage failed", error.message);
}
