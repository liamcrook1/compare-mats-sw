import type { Metadata } from "next";
import { setPassword } from "../actions";
import { AuthForm } from "@/components/AuthForm";
import { requireUser } from "@/lib/supabase/server";
export const metadata: Metadata = { title: "Choose a new password" };
export default async function Page() {
  await requireUser();
  return <div className="narrow page"><h1>Choose a new password</h1><AuthForm action={setPassword} button="Save password" password="new-password" /></div>;
}
