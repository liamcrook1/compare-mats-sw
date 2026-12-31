import { z } from "zod";
import { explain, fail } from "@/lib/http";
import { adminClient } from "@/lib/supabase/admin";
import { getUser } from "@/lib/supabase/server";
export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser(), id = z.uuid().safeParse((await params).id);
  if (!user || !id.success) return fail("We could not find that list.", 404);
  const { error } = await adminClient().from("price_lists").delete().eq("id", id.data).eq("user_id", user.id);
  return error ? explain(error) : Response.json({ ok: true });
}
