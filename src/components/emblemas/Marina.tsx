/** Gaviota: dibujo propio, homenaje de fan. */
export default function Marina() {
  const half = (
    <>
      <path d="M2 66C1 42 13 27 28 27C39 27 47 36 50 47V60C46 44 38 34 28 34C15 34 6 46 2 66Z" />
      <path d="M50 56.500H33V60H50Z" />
      <path d="M22 50.200A8.6 8.6 0 1 1 22 66.300A9.5 9.5 0 0 0 22 50.200Z" />
    </>
  );
  return (
    <g fill="#1b6fb8">
      {half}
      <g transform="translate(100 0) scale(-1 1)">{half}</g>
      <path d="M50 44 47.6 54 50 74 52.4 54Z" />
    </g>
  );
}
