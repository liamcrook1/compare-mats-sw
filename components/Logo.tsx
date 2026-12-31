/** The mark: three courses of brick as a price chart. The shortest, marked in yellow, is the best price. */
export function Mark({ size = 30 }: { size?: number }) {
  return <svg className="mark" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
    <path fill="#fff" d="M1 3h17v7H1zM20 3h11v7H20zM1 22h9v7H1zM12 22h13v7H12z" /><path fill="#ffe640" d="M1 12.5h15v7H1z" /></svg>;
}
