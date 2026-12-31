import { z } from "zod";
import { explain, fail } from "@/lib/http";
import { adminClient } from "@/lib/supabase/admin";
import { getUser } from "@/lib/supabase/server";
const key = z.object({ merchant: z.string().trim().min(1).max(60), category: z.string().max(120) });
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return fail("Log in to save a discount.", 401);
  const b = key.extend({ percent: z.number().gt(0).lt(100) }).safeParse(await req.json().catch(() => null));
  if (!b.success) return fail("Enter a discount between 0 and 100 percent.");
  const { error } = await adminClient().from("discounts").upsert({ user_id: user.id, ...b.data });
  return error ? explain(error) : Response.json({ ok: true });
}
export async function DELETE(req: Request) {
  const user = await getUser();
  if (!user) return fail("Log in first.", 401);
  const b = key.safeParse(await req.json().catch(() => null));
  if (!b.success) return fail("That discount was not found.");
  const { error } = await adminClient().from("discounts").delete().eq("user_id", user.id).eq("merchant", b.data.merchant).eq("category", b.data.category);
  return error ? explain(error) : Response.json({ ok: true });
}
