/** Espiral: dibujo propio, homenaje de fan. */
export const SPIRAL = 'M49 46C45 51 45 60 51 65C59 70 70 64 71 53C73 38 62 26 48 27C32 28 24 42 26 57C28 76 45 92 76 87';
export default function Uzumaki() {
  return (
    <g strokeLinecap="round">
      <circle cx={50} cy={50} r={45} fill="#e2442f" stroke="#17110f" strokeWidth={5} />
      <path d={SPIRAL} fill="none" stroke="#17110f" strokeWidth={5.4} />
    </g>
  );
}
