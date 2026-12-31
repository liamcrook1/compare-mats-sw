import { z } from "zod";
import { VAT_RATE } from "@/lib/compare";
import { explain, fail } from "@/lib/http";
import { adminClient } from "@/lib/supabase/admin";
import { getUser } from "@/lib/supabase/server";

const body = z.object({
  merchant: z.string().trim().min(1).max(60), vat: z.enum(["ex", "inc"]), validUntil: z.iso.date().nullable(),
  items: z.array(z.object({ code: z.string().max(60), name: z.string().trim().min(1).max(300), unit: z.string().trim().min(1).max(40), price: z.number().positive().max(1_000_000) })).min(1).max(10_000),
});
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return fail("Log in to save a price list.", 401);
  const b = body.safeParse(await req.json().catch(() => null));
  if (!b.success) return fail("Check the list has a merchant, and that every item has a name and a price.");
  const { merchant, vat, validUntil, items } = b.data;
  try {
    const db = adminClient();
    const { count, error: e1 } = await db.from("price_lists").select("id", { count: "exact", head: true }).eq("user_id", user.id);
    if (e1) throw e1;
    if ((count ?? 0) >= 20) return fail("You can keep up to 20 price lists. Delete an old one first.");
    const ex = items.map((i) => ({ ...i, price: Math.round((vat === "inc" ? i.price / (1 + VAT_RATE) : i.price) * 1e4) / 1e4 })).filter((i) => i.price > 0);
    const { data, error } = await db.rpc("save_price_list", { p_user: user.id, p_merchant: merchant, p_valid: validUntil, p_items: ex });
    if (error) throw error;
    return Response.json({ id: data });
  } catch (e) { return explain(e); }
}
