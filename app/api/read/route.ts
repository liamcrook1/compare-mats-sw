import { returnUsage, takeUsage } from "@/lib/account";
import { ReadError, readDocument, type Source } from "@/lib/ai";
import { hasAi } from "@/lib/env";
import { explain, fail } from "@/lib/http";
import { getUser } from "@/lib/supabase/server";

export const maxDuration = 120;
const MAX_BYTES = 4_000_000; // Vercel refuses anything over 4.5 MB

/** Goes by the file's real contents, not the name or type the browser claims. */
function sniff(b: Buffer) {
  if (b.subarray(0, 1024).includes("%PDF-")) return "application/pdf" as const;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg" as const;
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png" as const;
  if (b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP") return "image/webp" as const;
  return null;
}

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return fail("Log in to add a quote.", 401);
  if (!hasAi()) return fail("Quote reading is not switched on yet.", 503);
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES + 100_000) return fail("That file is over 4 MB. Try a smaller copy or a photo.", 413);

  let source: Source;
  try {
    const form = await req.formData();
    const file = form.get("file"), text = form.get("text");
    if (file instanceof File) {
      if (file.size > MAX_BYTES) return fail("That file is over 4 MB. Try a smaller copy or a photo.", 413);
      const buf = Buffer.from(await file.arrayBuffer());
      const mediaType = sniff(buf);
      if (!mediaType) return fail("Use a PDF or a photo (JPG, PNG or WebP).", 415);
      source = { mediaType, base64: buf.toString("base64") };
    } else if (typeof text === "string" && text.trim()) {
      if (text.length > 30_000) return fail("That is too much text for one quote. Split it into parts.", 413);
      source = { text: text.trim() };
    } else return fail("Add a file or paste some text.");
  } catch { return fail("That upload did not arrive properly. Try again."); }

  let taken = false;
  try {
    if (!(await takeUsage(user.id, "read"))) return fail("You have read as many quotes as your plan allows this month.", 402, "limit");
    taken = true;
    return Response.json(await readDocument(source));
  } catch (e) {
    // Unreadable documents still count, because reading them still costs money.
    if (taken && !(e instanceof ReadError)) await returnUsage(user.id, "read");
    return explain(e);
  }
}
