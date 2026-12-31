import { z } from "zod";
import { returnUsage, takeUsage } from "@/lib/account";
import { matchLines, ReadError } from "@/lib/ai";
import { site } from "@/lib/config";
import { hasAi } from "@/lib/env";
import { explain, fail } from "@/lib/http";
import { quoteFrom } from "@/lib/prices";
import { adminClient } from "@/lib/supabase/admin";
import { getUser } from "@/lib/supabase/server";
import { needSchema, quoteSchema, type ComparisonData, type Quote } from "@/lib/types";

export const maxDuration = 120;

const unique = (ids: string[]) => new Set(ids).size === ids.length;
const body = z.object({
  title: z.string().trim().min(1).max(120),
  quotes: z.array(quoteSchema).max(site.maxQuotes),
  sources: z.array(z.discriminatedUnion("type", [
    z.object({ type: z.literal("web"), merchant: z.string().min(1).max(60) }),
    z.object({ type: z.literal("list"), id: z.uuid() }),
  ])).max(site.maxQuotes).default([]),
  need: needSchema,
}).refine((b) => b.quotes.length + b.sources.length >= 2 && b.quotes.length + b.sources.length <= site.maxQuotes)
  .refine((b) => unique(b.sources.map((s) => JSON.stringify(s))) && b.quotes.every((q) => !q.id.startsWith("saved")))
  .refine((b) => unique(b.quotes.map((q) => q.id)) && b.quotes.every((q) => unique(q.lines.map((l) => l.id))) && unique(b.need.map((l) => l.id)));

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return fail("Log in to compare quotes.", 401);
  if (!hasAi()) return fail("Comparing is not switched on yet.", 503);
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail("Check each quote has a merchant name and at least one item, then try again.");
  const { title, quotes, need, sources } = parsed.data;
  if (sources.length && !need.length) return fail("Add your materials list so we know which prices to look up.");
  if (sources.length && need.length > 100) return fail("Saved prices can be looked up for up to 100 items at a time. Split your list into two.");
  if (quotes.reduce((n, q) => n + q.lines.length, need.length) > 500)
    return fail("That is more than 500 items in total. Split the job into two comparisons.");

  let taken = false;
  try {
    if (!(await takeUsage(user.id, "comparison"))) return fail("You have used all your comparisons for this month.", 402, "limit");
    taken = true;
    const perLine = Math.min(5, Math.max(2, Math.floor(700 / (need.length * sources.length || 1))));
    const looked = (await Promise.all(sources.map((s, i) => quoteFrom(s, `saved${i + 1}`, need, perLine, user.id)))).filter((q) => q !== null);
    const all: Quote[] = [...quotes, ...looked.filter((q) => q.lines.length).map((q) => ({ ...q, saved: true }))];
    const nothing = "We could not find enough of your list in those prices to compare. Try plainer descriptions with sizes, or add another merchant.";
    if (all.length < 2) throw new ReadError(nothing);
    const lookedIds = new Set(looked.map((q) => q.id));
    // Search results nobody asked for are dropped, so only chosen matches are kept.
    const rows = (await matchLines(all, need)).filter((r) => r.onList || r.members.some((m) => !lookedIds.has(m.quoteId)));
    const used = new Set(rows.flatMap((r) => r.members.map((m) => `${m.quoteId}/${m.lineId}`)));
    const kept = all.map((q) => (q.saved ? { ...q, lines: q.lines.filter((l) => used.has(`${q.id}/${l.id}`)) } : q)).filter((q) => q.lines.length);
    if (kept.length < 2) throw new ReadError(nothing);
    const missing = looked.filter((q) => !kept.some((k) => k.id === q.id)).map((q) => q.supplier);
    const data: ComparisonData = { quotes: kept, hasList: need.length > 0, rows, missing };
    const { data: saved, error } = await adminClient().from("comparisons")
      .insert({ user_id: user.id, title, data }).select("id").single();
    if (error) throw error;
    return Response.json({ id: saved.id });
  } catch (e) {
    if (taken) await returnUsage(user.id, "comparison");
    return explain(e);
  }
}
