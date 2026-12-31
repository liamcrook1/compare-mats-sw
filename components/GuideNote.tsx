import { gbp } from "@/lib/format";
import type { Guide } from "@/lib/guide";
/** Says what a typical price is based on, wherever one is shown. */
export const Sources = ({ g }: { g: Guide }) => <>{g.sources.map((s, i) => <span key={s.url + s.checked}>{i > 0 && (i === g.sources.length - 1 ? " and " : ", ")}<a href={s.url} target="_blank" rel="nofollow noopener">{s.name}</a> ({s.checked})</span>)}</>;
export const GuideNote = ({ g }: { g: Guide }) => <p className="soft small guide">Based on {gbp(g.low)} to {gbp(g.high)} {g.unit === "each" ? "each" : `per ${g.unit}`}{g.vat === "inc" ? " with VAT" : ", VAT basis not stated"}. {g.note && `${g.note} `}From <Sources g={g} />. Not a quote.</p>;
