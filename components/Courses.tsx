/** Decorative brickwork for the home page: each course is a price, and the shortest is picked out. */
const rows = [[9, 9, 5], [6, 9, 9, 4], [9, 9, 9], [6, 6], [9, 9, 7], [6, 9, 9, 6]];
export function Courses() {
  return <div className="courses" aria-hidden="true">{rows.map((r, i) => <div key={i} className={i === 3 ? "low" : undefined}>{r.map((w, j) => <i key={j} style={{ width: `${w * 3.1}%` }} />)}</div>)}</div>;
}
