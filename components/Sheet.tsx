import { compare, type ResultRow } from "@/lib/compare";
import { andList, gbp, gbpUnit, num } from "@/lib/format";
import type { ComparisonData } from "@/lib/types";

export type SheetAction = { type: "split"; rowId: string; quoteId: string } | { type: "confirm"; rowId: string };
type Props = { data: ComparisonData; onAction?: (a: SheetAction) => void; busy?: boolean };
const each = (u: string) => /^(each|ea|no|nr)\.?$/i.test(u);
const tidy = (u: string) => u.replace(/^m2$/i, "m²").replace(/^m3$/i, "m³");
const needsCheck = (r: ResultRow) => !r.row.checked || r.spreadWarning;

export function Sheet({ data, onAction, busy }: Props) {
  const res = compare(data);
  const { quotes } = data;
  const name = (id: string) => quotes.find((q) => q.id === id)?.supplier ?? "";
  const partial = res.shared.length < res.rows.length;
  const unsure = [...res.rows, ...res.extras].filter((r) => !r.row.checked).length;
  const noDelivery = quotes.filter((q) => q.delivery === null && !q.saved).map((q) => q.supplier);
  const saved = quotes.some((q) => q.saved);
  const discounted = quotes.some((q) => q.saved && q.supplier.includes("discount"));
  const noVat = quotes.filter((q) => q.vat === "unknown").map((q) => q.supplier);

  const line = (r: ResultRow) => {
    const check = needsCheck(r);
    return (
      <tr key={r.row.id} className={check ? "check" : undefined}>
        <th scope="row">
          {r.row.name}
          {Object.keys(r.cells).length > 0 && <span className="sub">{num(r.qty)}{each(r.row.unit) ? "" : ` ${tidy(r.row.unit)}`}{r.qtyDiffers ? ". Quoted quantities differ, so all are priced for this amount" : ""}</span>}
          {check && <span className="sub"><strong>Check this one.</strong> {r.spreadWarning ? "The prices are far apart, so a unit may be wrong." : "These may not be the same item."}</span>}
          {check && !r.row.checked && onAction && <span className="btns act"><button className="linkbtn" disabled={busy} onClick={() => onAction({ type: "confirm", rowId: r.row.id })}>These match</button></span>}
        </th>
        {quotes.map((q) => {
          const c = r.cells[q.id];
          return (
            <td key={q.id} data-label={q.supplier}>
              {!c ? <span className="none">{q.saved ? "No match" : "Not quoted"}</span> : c.cost === null ? <span className="none">No price</span> :
                r.cheapest.includes(q.id) ? <mark>{gbp(c.cost)}<span className="sr"> lowest</span></mark> : <span>{gbp(c.cost)}</span>}
              {c && c.unitCost !== null && <span className="sub">{gbpUnit(c.unitCost)} {each(r.row.unit) ? "each" : `per ${tidy(r.row.unit)}`}</span>}
              {c && (check || q.saved) && <span className="sub">{q.saved ? "Priced as" : "Quoted as"}: {c.line.description}</span>}
              {c?.note && <span className="sub">{c.note}</span>}
              {c && check && onAction && (Object.keys(r.cells).length > 1 || r.row.onList) && <span className="btns act"><button className="linkbtn" disabled={busy} onClick={() => onAction({ type: "split", rowId: r.row.id, quoteId: q.id })}>Not a match<span className="sr"> for {q.supplier}</span></button></span>}
            </td>
          );
        })}
      </tr>
    );
  };
  const head = (first: string) => <thead><tr><th scope="col">{first}</th>{quotes.map((q) => <th scope="col" key={q.id}>{q.supplier}</th>)}</tr></thead>;

  return (
    <div className="sheet">
      {res.best ? <>
        <p className="verdict">
          {res.bestIds.length > 1 ? <>{andList(res.bestIds.map(name))} tie at <mark>{gbp(res.best.total)}</mark></> : <>{res.best.quote.supplier} is cheapest at <mark>{gbp(res.best.total)}</mark></>}
          {partial ? ` on the ${res.shared.length} of ${res.rows.length} items everyone priced.` : " for everything."}{!res.deliveryCounted && " Delivery is not counted."}
        </p>
        {res.split && <p>Split the order between {andList(res.split.quoteIds.map(name))} and it comes to {gbp(res.split.total)}, saving another <strong>{gbp(res.split.saving)}</strong> {res.deliveryCounted ? "after delivery" : "before any extra delivery"}.</p>}
      </> : <p className="verdict">No item was priced by every merchant, so there is no fair overall winner. Compare line by line below.</p>}
      <p className="soft small">Prices exclude VAT.{noDelivery.length > 0 && ` ${andList(noDelivery)} did not state a delivery charge, so delivery is left out of every total to keep it fair. Ask them for it before you decide.`}{saved && noDelivery.length === 0 && " Saved prices do not include delivery, so it is left out of every total."}{discounted && " Discounted website prices are estimates. Your merchant may take the discount off a different list price."}{noVat.length > 0 && ` ${andList(noVat)} did not make VAT clear, so we have assumed it is not included.`}</p>
      {!!data.missing?.length && <p className="msg warn">Nothing on your list was found in {andList(data.missing)}, so it is not shown.</p>}
      {unsure > 0 && <p className="msg warn">{unsure === 1 ? "1 match needs" : `${unsure} matches need`} your eye before you rely on the totals.</p>}
      <table className="cmp">
        <caption className="sr">Price of each item from each merchant</caption>
        {head("Item")}
        <tbody>{res.rows.map(line)}</tbody>
        {res.best && <tfoot>
          <tr><th scope="row">{partial ? `Goods, ${res.shared.length} shared items` : "Goods"}</th>{res.suppliers.map((s) => <td key={s.quote.id} data-label={s.quote.supplier}><span>{gbp(s.shared)}</span></td>)}</tr>
          <tr><th scope="row">Delivery</th>{res.suppliers.map((s) => <td key={s.quote.id} data-label={s.quote.supplier}><span>{s.delivery === null ? "Not stated" : s.delivery === 0 ? "Free" : gbp(s.delivery)}</span></td>)}</tr>
          <tr><th scope="row">{res.deliveryCounted ? "Total" : "Total before delivery"}</th>{res.suppliers.map((s) => <td key={s.quote.id} data-label={s.quote.supplier}>{res.bestIds.includes(s.quote.id) ? <mark>{gbp(s.total)}</mark> : <span>{gbp(s.total)}</span>}</td>)}</tr>
        </tfoot>}
      </table>
      {res.extras.length > 0 && <>
        <h3 style={{ marginTop: "2rem" }}>Quoted, but not on your list</h3>
        <p className="soft small">These are not in the totals above.</p>
        <table className="cmp">{head("Item")}<tbody>{res.extras.map(line)}</tbody></table>
      </>}
    </div>
  );
}
