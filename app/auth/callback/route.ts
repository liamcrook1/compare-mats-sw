import { redirect } from "next/navigation";
import { hasAccounts } from "@/lib/env";
import { userClient } from "@/lib/supabase/server";

/** Where the links in confirmation and password emails land. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const reset = q.get("next") === "reset";
  const code = q.get("code");
  if (code && hasAccounts()) {
    const { error } = await (await userClient()).auth.exchangeCodeForSession(code);
    if (!error) redirect(reset ? "/reset" : "/app");
  }
  // Opening the link on another device still confirms the email, but cannot log that device in.
  redirect(reset ? "/forgot?problem=link" : code ? "/login?notice=confirmed" : "/login?notice=link");
}
