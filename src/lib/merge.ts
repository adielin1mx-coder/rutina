import type { Session } from './progression';

/*
 * Mezcla de lo que hay en la hoja con lo de este dispositivo (función pura).
 * Lo pendiente local gana. Lo que ya se había subido y ya no está en la hoja se borró en otro
 * dispositivo... salvo que falte demasiado de golpe: entonces la hoja se vació o se renombró la
 * pestaña, y lo local se conserva y se vuelve a subir.
 */

export interface MergeInput {
  local: Record<string, Session>;
  remote: Session[];
  pending: string[];
  deleted: string[];
}

export interface MergeResult {
  sessions: Record<string, Session>;
  /** Sesiones que la hoja perdió y hay que volver a subir. */
  restored: string[];
}

/** Desde cuántas sesiones perdidas, y qué parte de lo subido, deja de parecer un borrado normal. */
export const LOSS_MIN = 5;
export const LOSS_SHARE = 0.2;

export function mergeSessions({ local, remote, pending, deleted }: MergeInput): MergeResult {
  const gone = new Set(deleted);
  const waiting = new Set(pending);
  const sessions: Record<string, Session> = {};
  for (const s of remote) {
    if (gone.has(s.id)) continue;
    // Un script anterior a la v3 no guarda la variante: se conserva la que hay en este dispositivo.
    const mine = local[s.id];
    sessions[s.id] = s.variant === undefined && mine?.variant !== undefined ? { ...s, variant: mine.variant } : s;
  }
  for (const id of waiting) if (local[id]) sessions[id] = local[id];

  const remoteIds = new Set(remote.map((s) => s.id));
  const uploaded = Object.keys(local).filter((id) => !waiting.has(id));
  const missing = uploaded.filter((id) => !remoteIds.has(id) && !gone.has(id));
  const lost = missing.length > 0 && (remote.length === 0 || (missing.length >= LOSS_MIN && missing.length > uploaded.length * LOSS_SHARE));
  if (!lost) return { sessions, restored: [] };
  for (const id of missing) sessions[id] = local[id];
  return { sessions, restored: missing };
}
