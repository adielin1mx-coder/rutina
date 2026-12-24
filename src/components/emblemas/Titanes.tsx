const INK = '#1a0b08';
/** Un coloso sin piel que asoma sobre la muralla: dibujo propio, homenaje de fan. */
export default function Titanes() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M50 3C70 3 79 17 78 34C77.500 45 73 51 70 58L68 74H32L30 58C27 51 22.500 45 22 34C21 17 30 3 50 3Z" fill="#a32c20" stroke={INK} strokeWidth={2.6} />
      {/* Haces de músculo: frente, sienes y mejillas */}
      <path d="M49 6C38 7 31 14 30 27C36 24 43 25 49 30ZM51 6C62 7 69 14 70 27C64 24 57 25 51 30Z" fill="#d8503a" />
      <path d="M27.500 15C23.500 24 23.500 33 26 42L30 34C28.500 27 28.500 21 30.500 14ZM72.500 15C76.500 24 76.500 33 74 42L70 34C71.500 27 71.500 21 69.500 14Z" fill="#c9412f" />
      <path d="M27 45 36 49 32 62C30 56 28 51 27 45ZM73 45 64 49 68 62C70 56 72 51 73 45Z" fill="#d8503a" />
      <path d="M46 9C41 13 38 18 36.500 24M48 13C45 17 43 21 42 25.500M54 9C59 13 62 18 63.500 24M52 13C55 17 57 21 58 25.500M29.500 48 32 57M70.500 48 68 57" fill="none" stroke="#6d160f" strokeWidth={1.3} />
      <path d="M49 5V29H51V5Z" fill="#6d160f" />
      {/* Cuencas y ojos encendidos */}
      <path d="M26.500 32Q38 26 47.500 36Q46 45 36 44Q28 42 26.500 32ZM73.500 32Q62 26 52.500 36Q54 45 64 44Q72 42 73.500 32Z" fill={INK} />
      <path d="M31 36.500Q38 32.500 44 38Q38 41.500 31 36.500ZM69 36.500Q62 32.500 56 38Q62 41.500 69 36.500Z" fill="#ff9a2c" />
      <circle cx={38} cy={37.200} r={1.700} fill="#fff6c8" />
      <circle cx={62} cy={37.200} r={1.700} fill="#fff6c8" />
      <path d="M50 40 45.500 49 48.500 48 50 50 51.500 48 54.500 49Z" fill={INK} />
      {/* Dientes al descubierto */}
      <path d="M31.500 53Q50 48 68.500 53L66 68Q50 73 34 68Z" fill={INK} />
      <path d="M33.800 54.500 38.300 53.600V59.500H35ZM39.500 53.400 44 52.800V60H39.500ZM45.200 52.700 49.500 52.500V60.300H45.200ZM50.500 52.500 54.800 52.700V60.300H50.500ZM56 52.800 60.500 53.400V60H56ZM61.700 53.600 66.200 54.500 65 59.500H61.700ZM35.500 61.200 39 61.500V67.300L36.500 66.600ZM40.200 61.700 44.300 62V68.200L40.200 67.600ZM45.500 62.100 49.500 62.200V68.700L45.500 68.400ZM50.500 62.200 54.500 62.100V68.400L50.500 68.700ZM55.700 62 59.800 61.700V67.600L55.700 68.200ZM61 61.500 64.500 61.200 63.500 66.600 61 67.300Z" fill="#f6ead2" />
      {/* Muralla */}
      <path d="M2 74H98V98H2Z" fill="#8f8374" stroke={INK} strokeWidth={2.6} />
      <path d="M3.300 75.300H96.700V79H3.300Z" fill="#c9bca8" />
      <path d="M2 86.500H98M34 80V86.500M50 80V86.500M66 80V86.500M26 86.500V98M42 86.500V98M58 86.500V98M74 86.500V98" stroke="#4d443b" strokeWidth={1.500} />
      <path d="M50 98 47 91 51 86 48 80" fill="none" stroke={INK} strokeWidth={1.600} />
      {/* Dedos aferrados */}
      {[5, 12.500, 20, 73, 80.500, 88].map((x, i) => (
        <g key={x}>
          <rect x={x} y={67 + (i % 3 === 1 ? -1.500 : 0)} width={7} height={20} rx={3.400} fill="#b93727" stroke={INK} strokeWidth={1.700} />
          <path d={`M${x + 2.200} ${71 + (i % 3 === 1 ? -1.500 : 0)}v7`} stroke="#ef7a5c" strokeWidth={1.300} />
        </g>
      ))}
    </g>
  );
}
