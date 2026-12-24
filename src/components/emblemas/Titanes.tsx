const INK = '#1a0b08';
/** Un coloso sin piel que asoma sobre la muralla: dibujo propio, homenaje de fan. */
export default function Titanes() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M50 2C69 2 77 14 76 30C76 40 72 46 70 52L68 76H32L30 52C28 46 24 40 24 30C23 14 31 2 50 2Z" fill="#a8432f" stroke={INK} strokeWidth={2.6} />
      {/* Cráneo: tiras de músculo y tendón claro */}
      <path d="M46 4H54L53 27H47ZM33 9 39 6 41 26 35 27ZM67 9 61 6 59 26 65 27Z" fill="#e3a27c" />
      <path d="M43 5 44.500 26M57 5 55.500 26M29 14 31.500 27M71 14 68.500 27M50 4V26" fill="none" stroke="#5e1a14" strokeWidth={1.3} />
      {/* Cuencas hundidas y mirada fija */}
      <path d="M27 30Q38 25 47.500 31Q48 42 38 42.500Q28 41 27 30ZM73 30Q62 25 52.500 31Q52 42 62 42.500Q72 41 73 30Z" fill={INK} />
      <path d="M32.500 35.500Q38 31.500 43.500 35.500Q38 39 32.500 35.500ZM67.500 35.500Q62 31.500 56.500 35.500Q62 39 67.500 35.500Z" fill="#ffe2ac" />
      <circle cx={38} cy={35.400} r={1.600} fill="#6b2a14" />
      <circle cx={62} cy={35.400} r={1.600} fill="#6b2a14" />
      <path d="M26 28.500 47.500 28.500M74 28.500 52.500 28.500" stroke="#c9604a" strokeWidth={3} />
      {/* Pómulos, nariz y tiras de la mejilla */}
      <path d="M29 42Q37 48 45 46Q37 52 31 48.500ZM71 42Q63 48 55 46Q63 52 69 48.500Z" fill="#e3a27c" />
      <path d="M48.500 32H51.500L54 47.500 50 49.500 46 47.500Z" fill="#c9604a" stroke={INK} strokeWidth={1.200} />
      <path d="M34 52V74M66 52V74" stroke="#e08463" strokeWidth={2} />
      {/* Dientes largos y apretados, sin labios */}
      <path d="M37 52Q50 49 63 52V73H37Z" fill={INK} />
      <path d="M38.500 53.500H41.500V61.500H38.500ZM42.500 52.800H45.900V61.500H42.500ZM46.900 52.300H49.500V61.500H46.900ZM50.500 52.300H53.100V61.500H50.500ZM54.100 52.800H57.500V61.500H54.100ZM58.500 53.500H61.500V61.500H58.500ZM38.500 63H41.500V71H38.500ZM42.500 63H45.900V71.500H42.500ZM46.900 63H49.500V72H46.900ZM50.500 63H53.100V72H50.500ZM54.100 63H57.500V71.500H54.100ZM58.500 63H61.500V71H58.500Z" fill="#f4e6cb" />
      {/* Muralla */}
      <path d="M2 74H98V98H2Z" fill="#8f8374" stroke={INK} strokeWidth={2.6} />
      <path d="M3.300 75.300H96.700V79H3.300Z" fill="#c9bca8" />
      <path d="M2 86.500H98M34 80V86.500M50 80V86.500M66 80V86.500M26 86.500V98M42 86.500V98M58 86.500V98M74 86.500V98" stroke="#4d443b" strokeWidth={1.500} />
      <path d="M50 98 47 91 51 86 48 80" fill="none" stroke={INK} strokeWidth={1.600} />
      {/* Dedos aferrados */}
      {[5, 12.500, 20, 73, 80.500, 88].map((x, i) => (
        <g key={x}>
          <rect x={x} y={67 + (i % 3 === 1 ? -1.500 : 0)} width={7} height={20} rx={3.400} fill="#b14a38" stroke={INK} strokeWidth={1.700} />
          <path d={`M${x + 2.200} ${71 + (i % 3 === 1 ? -1.500 : 0)}v7`} stroke="#e3a27c" strokeWidth={1.300} />
        </g>
      ))}
    </g>
  );
}
