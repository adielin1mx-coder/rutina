/** Calavera con sombrero de paja: dibujo propio, homenaje de fan. */
const Bone = ({ angle }: { angle: number }) => (
  <g transform={`translate(50 56) rotate(${angle})`}>
    <path d="M-40 -3.4C-45 -10 -52 -4 -47.5 0C-52 4 -45 10 -40 3.4H40C45 10 52 4 47.5 0C52 -4 45 -10 40 -3.4Z" />
  </g>
);
export default function Piratas() {
  return (
    <g stroke="#14100d" strokeWidth={2} strokeLinejoin="round" fill="#fbf7ec">
      <Bone angle={38} />
      <Bone angle={-38} />
      <path d="M36 68H64L62 84Q50 92 38 84Z" />
      <path d="M50 26C72 26 78 42 76 54C75 64 68 70 60 72H40C32 70 25 64 24 54C22 42 28 26 50 26Z" />
      <path d="M37 78H63M43.5 69.5V86M50 70V88M56.5 69.5V86" fill="none" strokeWidth={1.5} />
      <ellipse cx={39.5} cy={53} rx={7.5} ry={8.5} fill="#14100d" />
      <ellipse cx={60.5} cy={53} rx={7.5} ry={8.5} fill="#14100d" />
      <ellipse cx={50} cy={63.5} rx={3} ry={2.6} fill="#14100d" />
      <path d="M28 36C27 6 73 6 72 36Z" fill="#f0b93a" />
      <path d="M27.6 36Q50 43 72.4 36L71.4 27.500Q50 34.5 28.6 27.500Z" fill="#c8282d" />
      <path d="M8 40Q28 31 50 38Q72 31 92 40Q74 48 50 44.500Q26 48 8 40Z" fill="#f0b93a" />
    </g>
  );
}
