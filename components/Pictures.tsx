import type { PictureKind } from "@/lib/guide";

/** Flat drawings of each material on a 96 x 72 grid, so they can be used small in a tile or large in the scene. */
const C = { brick: "#cf3b22", brick2: "#e2674d", brick3: "#a92c17", ink: "#1b1e25", grey: "#c3c8d1", grey2: "#9aa1ad", pale: "#e8eaee", wood: "#e3ab6b", wood2: "#c78845", mint: "#8fe3bd", mint2: "#0b7a53", pink: "#f5b8b8", gold: "#f2c14e", white: "#fff" };
const rows = (y0: number, n: number, x0: number, w: number, h: number, bw: number, tones: string[]) => Array.from({ length: n }, (_, r) => {
  const out = []; let x = x0 - (r % 2 ? bw / 2 : 0), i = r;
  while (x < x0 + w - 0.5) { const l = Math.max(x, x0), e = Math.min(x + bw - 1.5, x0 + w); if (e - l > 1) out.push(<rect key={`${r}-${x}`} x={l} y={y0 + r * (h + 1.5)} width={e - l} height={h} rx=".8" fill={tones[(i * 7 + r * 3) % tones.length]} />); x += bw; i++; }
  return out;
});
const Bricks = () => <>{rows(12, 6, 10, 76, 8, 20, [C.brick, C.brick2, C.brick, C.brick3])}</>;
const Blocks = () => <>{rows(14, 3, 8, 80, 16, 32, [C.grey, C.grey2, C.pale, C.grey])}</>;
const Plaster = () => <><path d="M22 10l44-4v58l-44 4z" fill={C.grey} /><path d="M30 12l44-4v58l-44 4z" fill={C.pale} /><path d="M30 12l5-.5v58l-5 .5z" fill={C.grey2} /><path d="M42 24l24-2M42 30l16-1.4" stroke={C.grey2} strokeWidth="2" strokeLinecap="round" /></>;
const Insulation = () => <>{[0, 1, 2].map((i) => <g key={i} transform={`translate(0 ${44 - i * 16})`}><path d="M14 6l12-8h58l-12 8z" fill={C.white} stroke={C.grey} /><rect x="14" y="6" width="58" height="13" fill={C.gold} /><path d="M72 6l12-8v13l-12 8z" fill="#d9a531" /><path d="M14 6h58v2.4H14zM14 16.600h58V19H14z" fill={C.grey} /></g>)}</>;
const Paving = () => <><path d="M8 44l30-22 50 12-28 26z" fill={C.grey2} /><path d="M10 43l14-10 23 6-14 11zM26 31.500l13-9 23 5.500-13 10zM51 40l23 6-14 12-24-7zM65 29l21 5.200-10 10-23-6z" fill={C.pale} /></>;
const Bag = ({ band = C.brick }: { band?: string }) => <><path d="M24 14q24-6 48 0l3 44q-27 7-54 0z" fill={C.pale} /><path d="M24 14q24-6 48 0l.4 5q-24-5-48.800 0z" fill={C.grey} /><path d="M22.600 32q25-5 51 0l1 14q-26 5-53 0z" fill={band} /><path d="M36 39h24" stroke={C.white} strokeWidth="3.500" strokeLinecap="round" /></>;
const Heap = ({ tone, dots }: { tone: string; dots: string }) => <><path d="M6 60Q30 10 48 12T90 60z" fill={tone} />{[[30, 46], [40, 32], [50, 24], [56, 40], [46, 50], [66, 50], [72, 56], [22, 55], [60, 30], [36, 56], [56, 55]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 ? 2.200 : 3.200} fill={dots} />)}</>;
const Paint = () => <><path d="M26 22h44l-3 40H29z" fill={C.pale} /><ellipse cx="48" cy="22" rx="22" ry="6" fill={C.mint} /><path d="M27.500 40h41l-.900 12H28.400z" fill={C.mint2} /><path d="M26 22q22-34 44 0" fill="none" stroke={C.grey2} strokeWidth="2.200" /></>;
const Timber = () => <>{[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <g key={`${r}${c}`} transform={`translate(${12 + c * 18.500} ${14 + r * 16})`}><rect width="17" height="14.500" rx="1" fill={(r + c) % 2 ? C.wood : "#edbd84"} /><path d="M3 11q5.500-10 11 0M6 12q2.500-5 5 0" fill="none" stroke={C.wood2} strokeWidth="1.300" /></g>))}</>;

const Roof = () => <><path d="M6 62L48 10l42 52z" fill={C.brick3} />{[0, 1, 2, 3].map((r) => Array.from({ length: r + 2 }, (_, c) => <path key={`${r}${c}`} d={`M${48 - (r + 2) * 7.500 + c * 15} ${22 + r * 11}h14v8a7 5 0 0 1-14 0z`} fill={(r + c) % 2 ? C.brick : C.brick2} />))}</>;
const Pipe = () => <><path d="M10 26h46a14 14 0 0 1 14 14v22" fill="none" stroke="#d9743a" strokeWidth="18" /><path d="M10 21h46" stroke="#eb9a69" strokeWidth="4" /><path d="M6 14h9v24H6zM58 56h24v9H58z" fill="#b95a25" /></>;
const Cable = () => <><circle cx="42" cy="38" r="27" fill={C.pale} /><circle cx="42" cy="38" r="21" fill="none" stroke={C.grey2} strokeWidth="6" /><circle cx="42" cy="38" r="13" fill="none" stroke={C.grey} strokeWidth="5" /><circle cx="42" cy="38" r="6" fill={C.ink} /><path d="M62 52q12 12 26 6" fill="none" stroke={C.grey2} strokeWidth="6" strokeLinecap="round" /></>;
const Tile = () => <>{[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={11 + c * 19} y={9 + r * 19} width="17" height="17" rx="1.500" fill={(r * 2 + c) % 3 ? C.pale : C.mint} />))}</>;
const Fence = () => <>{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${17 + i * 10.500} 14h9.500v44h-9.500z`} fill={i % 2 ? C.wood : "#edbd84"} />)}<path d="M8 8h8v56H8zM80 8h8v56h-8z" fill={C.grey2} /><path d="M16 58h64v6H16z" fill={C.grey} /></>;
const Fixing = () => <>{[0, 1, 2].map((i) => <g key={i} transform={`translate(${18 + i * 24} 8)`}><path d="M0 0h14l-2 7H2z" fill={C.grey2} /><path d="M4 7h6v36l-3 9-3-9z" fill={C.grey} /><path d="M3 16l8-3M3 23l8-3M3 30l8-3M3 37l8-3" stroke={C.grey2} strokeWidth="2" /></g>)}</>;
const Skip = () => <><path d="M6 26h84L78 60H18z" fill={C.gold} /><path d="M4 22h88v6H4z" fill="#d9a531" /><path d="M30 28l5 32M48 28v32M66 28l-5 32" stroke="#d9a531" strokeWidth="3" /><path d="M20 22q8-14 18-8 8-12 20-2 12-6 18 10z" fill={C.grey2} /></>;
const Lawn = () => <><path d="M8 40h64v20H8z" fill="#8a5a35" /><path d="M8 32h64v10H8z" fill="#3f9a62" /><circle cx="74" cy="42" r="17" fill="#8a5a35" /><circle cx="74" cy="42" r="17" fill="none" stroke="#3f9a62" strokeWidth="6" /><circle cx="74" cy="42" r="7" fill="none" stroke="#3f9a62" strokeWidth="4" />{[14, 26, 38, 50].map((x) => <path key={x} d={`M${x} 32l3-9 3 9z`} fill="#3f9a62" />)}</>;

export const art: Record<PictureKind, () => React.ReactNode> = {
  bricks: Bricks, blocks: Blocks, plasterboard: Plaster, insulation: Insulation, paving: Paving, concrete: () => <Bag />, timber: Timber, paint: Paint, roof: Roof, pipe: Pipe, cable: Cable, tile: Tile, fence: Fence, fixing: Fixing, lawn: Lawn, skip: Skip,
  sand: () => <Heap tone={C.gold} dots="#e0ab35" />, subbase: () => <Heap tone={C.grey2} dots={C.pale} />, gravel: () => <Heap tone={C.wood} dots="#f6dcbc" />,
};
export function Picture({ kind }: { kind: PictureKind }) { const A = art[kind]; return <svg viewBox="0 0 96 72" aria-hidden="true" focusable="false"><A /></svg>; }

/** Three ways to get concrete: mix it, a drum lorry, or a lorry that mixes on site. */
export function ConcreteArt({ way }: { way: "own" | "lorry" | "site" }) {
  const wheel = (x: number) => <g key={x}><circle cx={x} cy="82" r="10" fill={C.ink} /><circle cx={x} cy="82" r="4" fill={C.grey} /></g>;
  const cab = <><path d="M14 46h20a4 4 0 0 1 4 4v28H8V58z" fill={C.brick} /><path d="M17 51h13v12H12z" fill="#fbeeea" /><path d="M8 74h140v6H8z" fill={C.ink} /></>;
  return <svg viewBox="0 0 160 96" aria-hidden="true" focusable="false">
    {way === "own" && <><path d="M40 88l22-34M106 88L84 54M44 82h58" stroke={C.ink} strokeWidth="5" strokeLinecap="round" /><path d="M46 20l44-8 20 30-14 22-38 4-16-22z" fill={C.gold} /><path d="M46 20l44-8 5 8-46 9z" fill={C.ink} /><path d="M52 58l52-9" stroke="#d9a531" strokeWidth="4" /><path d="M122 88q14-22 32 0z" fill={C.grey2} /></>}
    {way === "lorry" && <>{cab}<path d="M46 52l34-26q22-8 44 2l16 20-12 18q-40 14-78 4z" fill={C.pale} /><path d="M66 37l20 36M88 24l24 46M112 24l22 34" stroke={C.brick} strokeWidth="6" /><path d="M136 46l18 26" stroke={C.grey2} strokeWidth="6" strokeLinecap="round" />{[24, 98, 124].map(wheel)}</>}
    {way === "site" && <>{cab}<path d="M46 24h36l-6 46H52z" fill={C.gold} /><path d="M84 24h36l-6 46H90z" fill={C.grey2} /><path d="M122 34h18v36h-18z" fill={C.mint2} /><path d="M126 70l28-18" stroke={C.ink} strokeWidth="7" strokeLinecap="round" />{[24, 98, 124].map(wheel)}</>}
  </svg>;
}

/** The yard on the home page. */
export function Yard() {
  const at = (x: number, y: number, s: number) => `translate(${x} ${y}) scale(${s})`;
  return <svg className="yard" viewBox="0 0 560 400" role="img" aria-label="Bricks, timber, plasterboard, insulation and cement stacked in a builder’s yard, with a best price tag on the bricks">
    <rect x="0" y="0" width="560" height="400" rx="24" fill="#f9e3dd" /><path d="M0 306h560v70a24 24 0 0 1-24 24H24a24 24 0 0 1-24-24z" fill="#f1cdc3" />
    <g transform={at(306, 82, 3.3)}><Plaster /></g>
    <g transform={at(196, 26, 2.1)}><Timber /></g>
    <path d="M196 168h200v8H196zM206 176h12v138h-12zM372 176h12v138h-12z" fill={C.ink} />
    <g transform={at(200, 172, 1.75)}><Insulation /></g>
    <g fill={C.wood2}><path d="M26 326h226v9H26zM34 335h22v14H34zM128 335h22v14h-22zM222 335h22v14h-22z" /></g>
    <rect x="36" y="174" width="206" height="152" fill="#f9e3dd" /><g>{rows(174, 9, 36, 206, 15.400, 46, [C.brick, C.brick2, C.brick, C.brick3, C.brick])}</g>
    <g transform={at(330, 236, 1.55)}><Bag /></g><g transform={at(412, 236, 1.55)}><Bag band={C.mint2} /></g>
    <g transform="rotate(-7 150 120)"><path d="M150 176v-22" stroke={C.ink} strokeWidth="2.500" /><path d="M64 96l18-20h152a8 8 0 0 1 8 8v64a8 8 0 0 1-8 8H82l-18-20z" fill={C.mint} /><circle cx="84" cy="116" r="6" fill="#f9e3dd" /><text x="104" y="111" fontSize="21" fontWeight="700" fill={C.ink}>Best price</text><text x="104" y="136" fontSize="17" fill={C.ink}>for this job</text></g>
  </svg>;
}

/** Three small diagrams: add quotes, line them up, see the cheapest. */
export function StepArt({ n }: { n: 1 | 2 | 3 }) {
  const line = (x: number, y: number, w: number, c: string = C.grey) => <rect key={`${x}${y}`} x={x} y={y} width={w} height="6" rx="3" fill={c} />;
  return <svg viewBox="0 0 240 150" aria-hidden="true" focusable="false">
    <rect width="240" height="150" rx="14" fill="#f4f5f7" />
    {n === 1 && [[-12, 34, C.brick], [0, 82, C.ink], [11, 130, C.mint2]].map(([r, x, c], i) => <g key={i} transform={`rotate(${r} ${Number(x) + 38} 80)`}><rect x={Number(x)} y="28" width="76" height="100" rx="6" fill="#fff" stroke={C.grey} />{line(Number(x) + 10, 40, 34, String(c))}{[58, 72, 86, 100].map((y) => line(Number(x) + 10, y, 30 + ((y * (i + 3)) % 24)))}</g>)}
    {n === 2 && <><rect x="24" y="22" width="192" height="106" rx="8" fill="#fff" stroke={C.grey} />{[C.brick, C.ink, C.mint2].map((c, i) => line(98 + i * 40, 34, 28, c))}{[54, 74, 94, 112].map((y) => <g key={y}>{line(36, y, 46, C.grey2)}{[0, 1, 2].map((i) => line(98 + i * 40, y, 28))}</g>)}</>}
    {n === 3 && <>{[[34, 168, C.grey], [66, 118, C.mint], [98, 150, C.grey]].map(([y, w, c]) => <rect key={y} x="36" y={Number(y)} width={Number(w)} height="22" rx="5" fill={String(c)} />)}<circle cx="178" cy="77" r="15" fill={C.mint2} /><path d="M171 77l5 5 10-10" fill="none" stroke="#fff" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round" /></>}
  </svg>;
}
