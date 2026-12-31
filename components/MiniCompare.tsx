import { compare } from "@/lib/compare";
import { example } from "@/lib/example";
/** A cut-down comparison for the home page. The full one is on How it works. */
export function MiniCompare() {
  const r = compare(example), money = (n: number) => `£${Math.round(n).toLocaleString("en-GB")}`;
  return <table className="mini"><caption className="sr">Example comparison with made-up prices</caption><thead><tr><th scope="col">Item</th>{example.quotes.map((q) => <th scope="col" key={q.id}><span className="sr">Merchant </span>{q.supplier.slice(-1)}</th>)}</tr></thead>
    <tbody>{r.rows.map((x) => <tr key={x.row.id}><th scope="row">{x.row.name.split(/ \d|,/)[0]}</th>{example.quotes.map((q) => { const c = x.cells[q.id]?.cost; return <td key={q.id}>{c == null ? <span className="none">Missing</span> : x.cheapest.includes(q.id) ? <mark>{money(c)}</mark> : money(c)}</td>; })}</tr>)}</tbody></table>;
}
