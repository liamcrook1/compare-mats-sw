import type { Metadata } from "next";
import { sendReset } from "../actions";
import { AuthForm } from "@/components/AuthForm";
export const metadata: Metadata = { title: "Reset your password" };
export default async function Page({ searchParams }: { searchParams: Promise<{ problem?: string }> }) {
  return <div className="narrow page"><h1>Reset your password</h1>
    {(await searchParams).problem && <p className="msg bad">That link did not work. It may have expired, or been opened on a different device. Send yourself a new one.</p>}
    <AuthForm action={sendReset} button="Email me a reset link" email /></div>;
}
