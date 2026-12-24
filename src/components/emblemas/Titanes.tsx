/** Un coloso que asoma sobre la muralla: dibujo propio, homenaje de fan. */
export default function Titanes() {
  return (
    <g strokeLinejoin="round">
      <path d="M50 6C73 6 82 24 80 44C79 58 74 68 68 76H32C26 68 21 58 20 44C18 24 27 6 50 6Z" fill="#b8432f" stroke="#1a0d0a" strokeWidth={2.4} />
      <path d="M50 8V26M40 9C36 16 35 22 36 28M60 9C64 16 65 22 64 28M28 18C26 26 26 32 28 38M72 18C74 26 74 32 72 38M24 48C28 52 30 58 30 66M76 48C72 52 70 58 70 66" fill="none" stroke="#6f2115" strokeWidth={2} strokeLinecap="round" />
      <path d="M27 36Q36 30 46 38Q44 46 35 45Q29 44 27 36ZM73 36Q64 30 54 38Q56 46 65 45Q71 44 73 36Z" fill="#1a0d0a" />
      <circle cx={38} cy={39.5} r={2} fill="#ffd9a0" />
      <circle cx={62} cy={39.5} r={2} fill="#ffd9a0" />
      <path d="M50 42 46 51H54Z" fill="#1a0d0a" />
      <path d="M31 56Q50 50 69 56L66 70H34Z" fill="#f3e6d2" stroke="#1a0d0a" strokeWidth={1.8} />
      <path d="M32.5 63H67.500M38 55V70M44 54V70M50 53.500V70M56 54V70M62 55V70" stroke="#1a0d0a" strokeWidth={1.3} />
      <path d="M4 72H96V97H4Z" fill="#a89c8c" stroke="#1a0d0a" strokeWidth={2.4} />
      <path d="M4 80.500H96M4 89H96M20 72V80.500M42 72V80.500M64 72V80.500M84 72V80.500M12 80.500V89M32 80.500V89M54 80.500V89M75 80.500V89M22 89V97M44 89V97M66 89V97M86 89V97" stroke="#5e544a" strokeWidth={1.4} />
      {[8, 15, 22, 71, 78, 85].map((x) => (
        <rect key={x} x={x} y={64} width={6} height={14} rx={3} fill="#b8432f" stroke="#1a0d0a" strokeWidth={1.5} />
      ))}
    </g>
  );
}
