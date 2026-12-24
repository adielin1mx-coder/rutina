/** Momentos que celebra el estilo activo. Los dibuja components/StyleFx.tsx. */
export type Moment = 'set' | 'record' | 'finish';

const listeners = new Set<(m: Moment) => void>();
export const playFx = (m: Moment) => listeners.forEach((l) => l(m));
export const onFx = (l: (m: Moment) => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
