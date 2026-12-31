import { z } from "zod";
import { splitOut } from "@/lib/compare";
import { explain, fail } from "@/lib/http";
import { adminClient } from "@/lib/supabase/admin";
import { getUser } from "@/lib/supabase/server";
import type { ComparisonData } from "@/lib/types";

const action = z.discriminatedUnion("type", [
  z.object({ type: z.literal("split"), rowId: z.string(), quoteId: z.string() }),
  z.object({ type: z.literal("confirm"), rowId: z.string() }),
  z.object({ type: z.literal("vat"), quoteId: z.string(), vat: z.enum(["ex", "inc"]) }),
]);
type Ctx = { params: Promise<{ id: string }> };

async function mine(ctx: Ctx) {
  const id = z.uuid().safeParse((await ctx.params).id);
  const user = await getUser();
  return user && id.success ? { id: id.data, userId: user.id } : null;
}

export async function PATCH(req: Request, ctx: Ctx) {
  const who = await mine(ctx);
  if (!who) return fail("We could not find that comparison.", 404);
  const a = action.safeParse(await req.json().catch(() => null));
  if (!a.success) return fail("That change was not understood.");
  try {
    const db = adminClient();
    const found = await db.from("comparisons").select("data").eq("id", who.id).eq("user_id", who.userId).maybeSingle();
    if (found.error) throw found.error;
    if (!found.data) return fail("We could not find that comparison.", 404);
    let data = found.data.data as ComparisonData;
    const act = a.data;
    if (act.type === "split") data = splitOut(data, act.rowId, act.quoteId);
    if (act.type === "confirm") data = { ...data, rows: data.rows.map((r) => (r.id === act.rowId ? { ...r, checked: true } : r)) };
    if (act.type === "vat") data = { ...data, quotes: data.quotes.map((q) => (q.id === act.quoteId ? { ...q, vat: act.vat } : q)) };
    const saved = await db.from("comparisons").update({ data }).eq("id", who.id).eq("user_id", who.userId);
    if (saved.error) throw saved.error;
    return Response.json({ data });
  } catch (e) { return explain(e); }
}

export async function DELETE(_: Request, ctx: Ctx) {
  const who = await mine(ctx);
  if (!who) return fail("We could not find that comparison.", 404);
  const { error } = await adminClient().from("comparisons").delete().eq("id", who.id).eq("user_id", who.userId);
  return error ? explain(error) : Response.json({ ok: true });
}
