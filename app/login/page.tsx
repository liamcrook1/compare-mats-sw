import type { Metadata } from "next";
import Link from "next/link";
import { logIn } from "../actions";
import { AuthForm } from "@/components/AuthForm";
export const metadata: Metadata = { title: "Log in" };
export default async function Page({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const { notice } = await searchParams;
  return <div className="narrow page"><h1>Log in</h1>
    {notice === "confirmed" && <p className="msg">Your email is confirmed. Log in to carry on.</p>}
    {notice === "link" && <p className="msg bad">That link has expired or was already used. Try logging in.</p>}
    <AuthForm action={logIn} button="Log in" email password="current-password" />
    <p style={{ marginTop: "1.5rem" }}><Link href="/forgot">Forgotten your password?</Link><br />New here? <Link href="/signup">Create an account</Link></p></div>;
}
