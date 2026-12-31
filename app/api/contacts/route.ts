import { z } from "zod";
import { explain, fail } from "@/lib/http";
import { adminClient } from "@/lib/supabase/admin";
import { getUser } from "@/lib/supabase/server";
const body = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.union([z.literal(""), z.email().max(200)]), phone: z.string().trim().max(30).regex(/^[+\d ()-]*$/),
}).refine((b) => b.email || b.phone);
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return fail("Log in to save a merchant.", 401);
  const b = body.safeParse(await req.json().catch(() => null));
  if (!b.success) return fail("Enter a name and a valid email address or phone number.");
  try {
    const db = adminClient();
    const { count, error: e1 } = await db.from("contacts").select("id", { count: "exact", head: true }).eq("user_id", user.id);
    if (e1) throw e1;
    if ((count ?? 0) >= 30) return fail("You can save up to 30 merchants.");
    const { data, error } = await db.from("contacts").insert({ user_id: user.id, name: b.data.name, email: b.data.email || null, phone: b.data.phone || null }).select("id, name, email, phone").single();
    if (error) throw error;
    return Response.json(data);
  } catch (e) { return explain(e); }
}
export async function DELETE(req: Request) {
  const user = await getUser(), b = z.object({ id: z.uuid() }).safeParse(await req.json().catch(() => null));
  if (!user || !b.success) return fail("We could not find that merchant.", 404);
  const { error } = await adminClient().from("contacts").delete().eq("id", b.data.id).eq("user_id", user.id);
  return error ? explain(error) : Response.json({ ok: true });
}
