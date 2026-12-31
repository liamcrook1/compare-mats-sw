import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { hasAccounts } from "../env";

/** Acts as the signed-in visitor, so the database's own access rules apply. */
export async function userClient() {
  const jar = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (all) => {
        // Pages cannot set cookies. proxy.ts refreshes the session for them.
        try { all.forEach(({ name, value, options }) => jar.set(name, value, options)); } catch {}
      },
    },
  });
}

export async function getUser() {
  await connection(); // always run per visit, never at build time
  if (!hasAccounts()) return null;
  const { data } = await (await userClient()).auth.getUser();
  return data.user;
}

export async function requireUser() {
  const user = await getUser();
  if (!user) redirect("/login");
  return user;
}
