import { hasAccounts, hasPayments } from "@/lib/env";
import { stripe, syncCustomer } from "@/lib/stripe";

/** Stripe calls this when someone pays, cancels or a card fails. */
export async function POST(req: Request) {
  if (!hasPayments() || !hasAccounts()) return new Response("Payments are not set up", { status: 503 });
  let event;
  try {
    event = await stripe().webhooks.constructEventAsync(await req.text(), req.headers.get("stripe-signature") ?? "", process.env.STRIPE_WEBHOOK_SECRET!);
  } catch { return new Response("Bad signature", { status: 400 }); }
  if (event.type === "checkout.session.completed" || event.type.startsWith("customer.subscription.")) {
    const customer = (event.data.object as { customer?: string | { id: string } | null }).customer;
    const id = typeof customer === "string" ? customer : customer?.id;
    // An error here returns 500, which makes Stripe try again later.
    if (id) await syncCustomer(id);
  }
  return new Response("ok");
}
