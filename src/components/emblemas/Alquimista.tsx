/** Cruz con serpiente, alas y corona: dibujo propio, homenaje de fan. */
export default function Alquimista() {
  const arm = 'M48.4 26V24L45 21.5 50 14.5 55 21.5 51.6 24V26Z';
  return (
    <g fill="#d8a531">
      <path d="M41 1.500Q44 7 46 4.5 48 3 50 1 52 3 54 4.5 56 7 59 1.500V9.500H41Z" />
      {[1, -1].map((s) => (
        <path key={s} transform={s < 0 ? 'translate(100 0) scale(-1 1)' : undefined} d="M19 7.500H36.500C37.5 12 41 15.5 46 17.500C41 18.5 37 17.5 34 15.500C30 16.5 27 16 25.5 13.500C22.5 13.5 20 11.5 19 7.500Z" />
      ))}
      <path d="M48.4 25H51.600V91H48.400ZM30 43.400H70V46.600H30Z" />
      <path d={arm} />
      <path d={arm} transform="rotate(90 50 45)" />
      <path d={arm} transform="rotate(-90 50 45)" />
      <path d="M48.4 88V90L45 92 50 99 55 92 51.6 90V88Z" />
      <path d="M41.5 49C35 38 42 31.5 50 31.500C59 31.5 64 39 62 46.500C59.5 55 45 58.5 44.5 67C44.2 74 54.5 76 54 84C53.8 87 52.5 88.5 51 89.5" fill="none" stroke="#d8a531" strokeWidth={4.4} strokeLinecap="round" />
      <path d="M37.5 47.5 44 46.500C45.5 50 45.5 53 43.5 56.500L39 54C36.5 52 36.5 49.5 37.5 47.500Z" />
      <circle cx={41.3} cy={50.2} r={0.9} fill="#1a0c0c" />
    </g>
  );
}
