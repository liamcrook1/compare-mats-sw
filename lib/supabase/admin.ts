import "server-only";
import { createClient } from "@supabase/supabase-js";

/** Bypasses the database's access rules. Always filter by a user id taken from the session. */
export const adminClient = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
