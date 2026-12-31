import { gbp } from "@/lib/format";
import type { Guide } from "@/lib/guide";
/** Says what a typical price is based on, wherever one is shown. */
export const GuideNote = ({ g }: { g: Guide }) => <p className="soft small guide">Based on {gbp(g.low)} to {gbp(g.high)} per {g.unit}{g.vat === "inc" ? " with VAT" : ", VAT basis not stated"}, for {g.name.charAt(0).toLowerCase() === g.name.charAt(0) || /^(PIR|MOT|C\d)/.test(g.name) ? g.name : g.name.charAt(0).toLowerCase() + g.name.slice(1)}. {g.note && `${g.note} `}From <a href={g.source.url} target="_blank" rel="nofollow noopener">{g.source.name}</a>, {g.source.checked}. Not a quote.</p>;
