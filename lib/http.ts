import "server-only";
import { ReadError } from "./ai";

export const fail = (message: string, status = 400, code?: string) => Response.json({ error: message, code }, { status });

export function explain(e: unknown) {
  if (e instanceof ReadError) return fail(e.message, 422);
  console.error(e);
  return fail("Something went wrong on our side. Nothing was counted against your plan. Try again in a minute.", 500);
}
