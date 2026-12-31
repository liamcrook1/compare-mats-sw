import "server-only";
import Stripe from "stripe";
import { adminClient } from "./supabase/admin";

export const stripe = () => new Stripe(process.env.STRIPE_SECRET_KEY!);

/**
 * Copies a customer's current subscription from Stripe into our database. It always asks Stripe
 * for the latest, so repeated or out-of-order notifications cannot leave the wrong plan behind.
 */
export async function syncCustomer(customerId: string) {
  const subs = await stripe().subscriptions.list({ customer: customerId, status: "all", limit: 20 });
  const live = ["active", "trialing", "past_due"];
  const sub = subs.data.find((s) => live.includes(s.status)) ?? subs.data[0];
  const end = sub?.items.data[0]?.current_period_end;
  const { error } = await adminClient().from("accounts").update({
    subscription_status: sub?.status ?? null,
    plan: !sub ? null : sub.items.data[0]?.price?.id === process.env.STRIPE_PREMIUM_PRICE_ID ? "premium" : "pro",
    paid_until: end ? new Date(end * 1000).toISOString() : null,
    cancels: !!(sub && (sub.cancel_at_period_end || sub.cancel_at)),
  }).eq("stripe_customer_id", customerId);
  if (error) throw error;
}

export async function customerFor(userId: string, email: string | undefined, existing: string | null) {
  if (existing) return existing;
  const customer = await stripe().customers.create(
    { email, metadata: { user_id: userId } }, { idempotencyKey: `customer-${userId}` });
  const { error } = await adminClient().from("accounts").upsert({ user_id: userId, stripe_customer_id: customer.id });
  if (error) throw error;
  return customer.id;
}
