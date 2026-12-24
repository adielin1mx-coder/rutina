import type { StyleId } from '@/data/estilos';
import Alquimista from './Alquimista';
import Berserk from './Berserk';
import Exploradores from './Exploradores';
import Marina from './Marina';
import Piratas from './Piratas';
import Titanes from './Titanes';
import Uchiha from './Uchiha';
import Uzumaki from './Uzumaki';
import Zoro from './Zoro';

/*
 * Un emblema por estilo, en un lienzo de 100 × 100. Son dibujos propios, homenaje de fan sin fines comerciales; los
 * símbolos pertenecen a sus autores. Para retirar uno basta quitar su archivo y su línea aquí.
 */
export const EMBLEMS: Partial<Record<StyleId, () => React.JSX.Element>> = {
  berserk: Berserk,
  uchiha: Uchiha,
  uzumaki: Uzumaki,
  zoro: Zoro,
  piratas: Piratas,
  marina: Marina,
  titanes: Titanes,
  exploradores: Exploradores,
  alquimista: Alquimista,
};

export function Emblem({ style, className }: { style: StyleId; className?: string }) {
  const Mark = EMBLEMS[style];
  return Mark ? (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <Mark />
    </svg>
  ) : null;
}
