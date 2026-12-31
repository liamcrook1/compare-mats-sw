import type { Metadata } from "next";
import Link from "next/link";
import { hasAi, hasPayments } from "@/lib/env";
import { deleteAccount, manageBilling, startPlan } from "../actions";
import { AuthForm } from "@/components/AuthForm";
import { Submit } from "@/components/Submit";
import { getAccount } from "@/lib/account";
import { day } from "@/lib/format";
import { requireUser } from "@/lib/supabase/server";
export const metadata: Metadata = { title: "Account" };
export default async function Page({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const user = await requireUser();
  const a = await getAccount(user.id);
  const { notice } = await searchParams;
  return <div className="prose page stack">
    <h1>Account</h1>
    {notice === "paid" && <p className="msg">{a.pro ? `Payment received. You are on ${a.planName}.` : "Payment received. Your plan updates in a few seconds, so refresh this page shortly."}</p>}
    {notice === "payments-off" && <p className="msg warn">Paid plans are not switched on yet.</p>}
    <p>Logged in as <strong>{user.email}</strong></p>
    <section className="plan"><h2>{a.planName} plan</h2>
      {hasAi() && <p>{a.comparisonsUsed} of {a.limits.comparisons} comparisons used this month.</p>}
      {a.status === "past_due" && <p className="msg bad">Your last payment failed. Update your card to keep {a.planName}.</p>}
      {a.pro && a.paidUntil && <p>{a.cancels ? `${a.planName} ends` : "Renews"} on {day(a.paidUntil)}.</p>}
      <div className="rowline">
        {!a.pro && hasPayments() && <Link className="btn" href="/pricing">Upgrade</Link>}
        {a.customerId && a.status && <form action={manageBilling}><Submit className="btn plain">Change plan, card, invoices and cancelling</Submit></form>}
      </div></section>
    <p><Link href="/reset">Change your password</Link></p>
    <section><h2>Delete your account</h2><p>This removes your login and every saved comparison, and stops any subscription straight away. It cannot be undone.</p><AuthForm action={deleteAccount} button="Delete my account" danger /></section>
  </div>;
}
