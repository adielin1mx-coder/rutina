import { useSyncExternalStore } from 'react';

/*
 * Guardado en el navegador. Si falla (espacio lleno, modo privado), la app sigue en memoria,
 * pero se avisa: al cerrar se perdería lo anotado.
 */

let failing = false;
const listeners = new Set<() => void>();

function report(next: boolean) {
  if (failing === next) return;
  failing = next;
  listeners.forEach((l) => l());
}

export function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** Guarda y devuelve si se pudo. `null` borra la clave. */
export function saveJson(key: string, value: unknown): boolean {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
    report(false);
    return true;
  } catch {
    report(true);
    return false;
  }
}

/** ¿El último intento de guardar falló? */
export const useStorageFailing = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => failing,
  );
