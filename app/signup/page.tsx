import type { Metadata } from "next";
import Link from "next/link";
import { signUp } from "../actions";
import { AuthForm } from "@/components/AuthForm";
import { ComingSoon } from "@/components/ComingSoon";
import { hasAccounts, hasAi } from "@/lib/env";
import { connection } from "next/server";
import { site } from "@/lib/config";
export const metadata: Metadata = { title: "Create an account" };
export default async function Page() {
  await connection();
  if (!hasAccounts()) return <ComingSoon />;
  return <div className="narrow page"><h1>Create an account</h1><p>{hasAi() ? `${site.free.comparisons} free comparisons a month. No card needed.` : "Free, with no card needed. Save your trade prices and discounts, and ask all your merchants for a price in one message. Uploading quotes is coming soon."}</p>
    <AuthForm action={signUp} button="Create account" email password="new-password" />
    <p className="small" style={{ marginTop: "1.5rem" }}>By creating an account you agree to the <Link href="/terms">terms</Link>. The <Link href="/privacy">privacy page</Link> explains what happens to your quotes.</p>
    <p>Already have an account? <Link href="/login">Log in</Link></p></div>;
}
