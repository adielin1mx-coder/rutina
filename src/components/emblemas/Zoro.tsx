/** Tres katanas cruzadas: dibujo propio, homenaje de fan. */
function Katana({ angle, grip, guard }: { angle: number; grip: string; guard: string }) {
  return (
    <g transform={`translate(50 52) rotate(${angle})`} strokeLinejoin="round">
      <path d="M-2.6 16C-3.6 -6 -3 -28 1.8 -50C4.6 -30 3.8 -8 2.6 16Z" fill="#e9eef0" stroke="#0b1511" strokeWidth={1.4} />
      <path d="M.6 14C.2 -8 .6 -26 2 -44" fill="none" stroke="#93a5a4" strokeWidth={1} />
      <path d="M-2.7 19H2.7V44H-2.7Z" fill={grip} stroke="#0b1511" strokeWidth={1.4} />
      <path d="M-2.4 24 2.4 28M2.4 24-2.4 28M-2.4 32 2.4 36M2.4 32-2.4 36" stroke="#0b1511" strokeWidth={0.9} />
      <rect x={-6.5} y={15.5} width={13} height={4} rx={1.8} fill={guard} stroke="#0b1511" strokeWidth={1.2} />
    </g>
  );
}
export default function Zoro() {
  return (
    <>
      <Katana angle={-48} grip="#b3262b" guard="#d8b04a" />
      <Katana angle={48} grip="#2b2f3a" guard="#c9a13c" />
      <Katana angle={0} grip="#f4f1e6" guard="#d8b04a" />
    </>
  );
}
