/** Momentos que anima el estilo activo. Los dibuja components/StyleFx.tsx. */
export type Moment = 'set' | 'record' | 'finish' | 'start' | 'rest' | 'view' | 'style';

type Listener = (m: Moment, word: string) => void;
const listeners = new Set<Listener>();
/** `word` es el texto de la escena: el nombre del día al iniciar. */
export const playFx = (m: Moment, word = '') => listeners.forEach((l) => l(m, word));
export const onFx = (l: Listener) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
