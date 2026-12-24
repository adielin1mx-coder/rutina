/** Alas cruzadas sobre un escudo: dibujo propio, homenaje de fan. */
// Cada pluma: [x, y, largo, ancho, giro]. El ala clara es la derecha; la azul es su espejo y queda detrás.
const FEATHERS: [number, number, number, number, number][] = [
  [78, 14, 25, 8, -52], [82, 25, 23, 8, -46], [83.5, 35.5, 21, 7.6, -41], [83.5, 45.5, 19.5, 7.2, -36], [82, 55, 18, 6.8, -31], [79, 64, 16.5, 6.2, -26], [74, 72, 15, 5.6, -21], [67, 78.5, 13, 5, -16],
  [66, 25, 18, 6.6, -54], [67.5, 35, 17, 6.2, -49], [68, 44.5, 16, 6, -44], [67, 53.5, 15, 5.6, -39], [64.5, 62, 14, 5.2, -34], [60, 70, 13, 4.8, -30],
  [54.5, 34, 13, 4.8, -60], [55, 43, 13, 4.6, -56], [54.5, 52, 12, 4.4, -52], [52, 60.5, 12, 4.2, -48], [47.5, 68.5, 12, 4, -45],
];
const wing = FEATHERS.map(([x, y, l, w, r], i) => <path key={i} transform={`translate(${x} ${y}) rotate(${r})`} d={`M${-l / 2} ${w * 0.1}L${-l * 0.22} ${-w / 2}L${l / 2} ${-w * 0.42}L${l * 0.3} ${w / 2}L${-l * 0.36} ${w / 2}Z`} />);
const quill = <path d="M24 95C36 88 44 80 50 71L53 74C47 84 38 91 24 95Z" />;
export default function Exploradores() {
  return (
    <g strokeLinejoin="round">
      <path d="M12 6H88V72L50 97 12 72Z" fill="#cfd2c6" stroke="#1c2219" strokeWidth={2.4} />
      <path d="M17 11H83V69.500L50 91 17 69.500Z" fill="#6d7a68" />
      <g fill="#234a9c" stroke="#101a33" strokeWidth={0.9} transform="translate(100 0) scale(-1 1)">
        {wing}
        {quill}
      </g>
      <g fill="#fbfbf6" stroke="#2a3027" strokeWidth={0.9}>
        {wing}
        {quill}
      </g>
    </g>
  );
}
