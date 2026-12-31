/** The mark: three courses of brick as a price chart. The shortest, in mint, is the best price. */
export function Mark({ size = 30, light }: { size?: number; light?: boolean }) {
  return <svg className="mark" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
    <path fill={light ? "#fff" : "#cf3b22"} d="M2 4h16a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM22 4h8a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-8a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM2 22h8a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1zM14 22h12a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H14a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1z" />
    <path fill={light ? "#8fe3bd" : "#23b581"} d="M2 13h13a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1z" /></svg>;
}
