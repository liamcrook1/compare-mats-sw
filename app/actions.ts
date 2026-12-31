"use server";
import { redirect } from "next/navigation";
import { getAccount } from "@/lib/account";
import { hasAccounts, hasPayments, siteUrl } from "@/lib/env";
import { customerFor, stripe } from "@/lib/stripe";
import { adminClient } from "@/lib/supabase/admin";
import { requireUser, userClient } from "@/lib/supabase/server";

export type FormState = { error?: string; done?: string; email?: string } | null;
const field = (f: FormData, k: string) => String(f.get(k) ?? "");
const OFF = "Accounts are not switched on yet.";

function authMessage(code: string | undefined) {
  switch (code) {
    case "invalid_credentials": return "That email and password do not match. Check them, or reset your password.";
    case "email_not_confirmed": return "Confirm your email first. Look for our message in your inbox or junk folder.";
    case "weak_password": return "Choose a longer or less common password.";
    case "same_password": return "That is already your password. Choose a new one.";
    case "email_address_invalid": case "validation_failed": return "Check the email address and try again.";
    case "over_email_send_rate_limit": case "over_request_rate_limit": return "Too many tries. Wait a few minutes and try again.";
    default: return "That did not work. Try again in a minute.";
  }
}

export async function signUp(_: FormState, f: FormData): Promise<FormState> {
  if (!hasAccounts()) return { error: OFF };
  const email = field(f, "email").trim(), password = field(f, "password");
  if (password.length < 10) return { error: "Use at least 10 characters for your password.", email };
  const { data, error } = await (await userClient()).auth.signUp({ email, password, options: { emailRedirectTo: `${siteUrl()}/auth/callback` } });
  if (error && error.code !== "user_already_exists") return { error: authMessage(error.code), email };
  if (data?.session) redirect("/app");
  return { done: `Check ${email} for a link to confirm your account. If you already have an account, log in instead.` };
}

export async function logIn(_: FormState, f: FormData): Promise<FormState> {
  if (!hasAccounts()) return { error: OFF };
  const email = field(f, "email").trim();
  const { error } = await (await userClient()).auth.signInWithPassword({ email, password: field(f, "password") });
  if (error) return { error: authMessage(error.code), email };
  redirect("/app");
}

export async function logOut() {
  if (hasAccounts()) await (await userClient()).auth.signOut({ scope: "local" });
  redirect("/");
}

export async function sendReset(_: FormState, f: FormData): Promise<FormState> {
  if (!hasAccounts()) return { error: OFF };
  const email = field(f, "email").trim();
  const { error } = await (await userClient()).auth.resetPasswordForEmail(email, { redirectTo: `${siteUrl()}/auth/callback?next=reset` });
  if (error) return { error: authMessage(error.code), email };
  return { done: `If ${email} has an account, a reset link is on its way. Open it on this device.` };
}

export async function setPassword(_: FormState, f: FormData): Promise<FormState> {
  await requireUser();
  const password = field(f, "password");
  if (password.length < 10) return { error: "Use at least 10 characters for your password." };
  const { error } = await (await userClient()).auth.updateUser({ password });
  if (error) return { error: authMessage(error.code) };
  redirect("/app");
}

export async function startPlan(f: FormData): Promise<void> {
  const price = field(f, "plan") === "premium" ? process.env.STRIPE_PREMIUM_PRICE_ID! : process.env.STRIPE_PRICE_ID!;
  const user = await requireUser();
  if (!hasPayments()) redirect("/account?notice=payments-off");
  const account = await getAccount(user.id);
  if (account.pro) redirect("/account");
  const customer = await customerFor(user.id, user.email, account.customerId);
  // Ask Stripe too, so nobody can end up paying twice while a notification is on its way.
  const subs = await stripe().subscriptions.list({ customer, status: "active", limit: 1 });
  if (subs.data.length) redirect("/account?notice=paid");
  const session = await stripe().checkout.sessions.create({
    mode: "subscription", customer,
    line_items: [{ price, quantity: 1 }],
    success_url: `${siteUrl()}/account?notice=paid`, cancel_url: `${siteUrl()}/pricing`,
  });
  redirect(session.url!);
}

export async function manageBilling(): Promise<void> {
  const user = await requireUser();
  const { customerId } = await getAccount(user.id);
  if (!hasPayments() || !customerId) redirect("/account");
  const portal = await stripe().billingPortal.sessions.create({ customer: customerId, return_url: `${siteUrl()}/account` });
  redirect(portal.url);
}

export async function deleteAccount(_: FormState, f: FormData): Promise<FormState> {
  const user = await requireUser();
  if (field(f, "confirm").trim().toLowerCase() !== "delete") return { error: "Type delete to confirm." };
  try {
    const { customerId } = await getAccount(user.id);
    // Stop the payments first. If that fails, keep the account so it can be tried again.
    if (customerId) {
      const subs = await stripe().subscriptions.list({ customer: customerId, status: "all", limit: 20 });
      for (const s of subs.data) if (!["canceled", "incomplete_expired"].includes(s.status)) await stripe().subscriptions.cancel(s.id);
    }
    const { error } = await adminClient().auth.admin.deleteUser(user.id);
    if (error) throw error;
  } catch (e) {
    console.error(e);
    return { error: "We could not delete your account just now. Nothing was removed. Try again in a minute." };
  }
  await (await userClient()).auth.signOut({ scope: "local" });
  redirect("/?notice=deleted");
}
