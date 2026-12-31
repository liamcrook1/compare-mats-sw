import { z } from "zod";
import { site } from "./config";

const money = z.number().finite().min(-1_000_000).max(10_000_000).nullable();
const id = z.string().min(1).max(40);

export const lineSchema = z.object({
  id,
  description: z.string().max(400),
  qty: z.number().finite().min(0).max(10_000_000).nullable(),
  unit: z.string().max(40),
  /** Net price for ONE `unit`, after any discount. */
  unitPrice: money,
  lineTotal: money,
});

export const quoteSchema = z.object({
  id,
  supplier: z.string().trim().min(1).max(80),
  vat: z.enum(["ex", "inc", "unknown"]),
  /** null means the quote does not say. 0 means free delivery. */
  delivery: money,
  /** Goods total printed on the quote, used to check the reading. */
  printedTotal: money,
  lines: z.array(lineSchema).min(1).max(site.maxLinesPerQuote),
});

export const needSchema = z.array(lineSchema).max(site.maxLinesPerQuote);

export const memberSchema = z.object({
  quoteId: id,
  lineId: id,
  /** How many comparison units are in one quoted unit, e.g. a 2.88 m2 board = 2.88. */
  perUnit: z.number().positive().finite(),
  note: z.string().max(200),
});

export const rowSchema = z.object({
  id,
  name: z.string().max(400),
  unit: z.string().max(40),
  /** Quantity wanted, in comparison units, from the user's own list. */
  need: z.number().nullable(),
  onList: z.boolean(),
  checked: z.boolean(),
  members: z.array(memberSchema),
});

export type Line = z.infer<typeof lineSchema>;
/** `saved` marks prices looked up from a website feed or trade list instead of a quote. */
export type Quote = z.infer<typeof quoteSchema> & { saved?: boolean };
export type Member = z.infer<typeof memberSchema>;
export type Row = z.infer<typeof rowSchema>;
export type ComparisonData = { quotes: Quote[]; hasList: boolean; rows: Row[]; /** Saved prices where nothing on the list was found. */ missing?: string[] };
