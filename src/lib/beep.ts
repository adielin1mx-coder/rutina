/*
 * Pitido del descanso. Los navegadores solo dejan sonar un AudioContext creado o reanudado dentro de
 * un toque: `unlockAudio` se llama al marcar la serie y el mismo contexto suena al terminar.
 */

let ctx: AudioContext | null = null;

export function unlockAudio() {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    if (!ctx || ctx.state === 'closed') ctx = new Ctx();
    if (ctx.state !== 'running') void ctx.resume().catch(() => undefined);
  } catch {
    /* sin audio */
  }
}

/** El mismo audio, para los sonidos de los efectos. `null` si el navegador aún no lo deja sonar. */
export function getAudio() {
  unlockAudio();
  return ctx;
}

export async function beep() {
  unlockAudio();
  const c = ctx;
  if (!c) return;
  try {
    if (c.state !== 'running') await c.resume();
    [0, 0.22].forEach((t) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.0001, c.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.25, c.currentTime + t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t + 0.18);
      o.connect(g).connect(c.destination);
      o.start(c.currentTime + t);
      o.stop(c.currentTime + t + 0.2);
    });
  } catch {
    /* sin audio */
  }
}

/** Aviso de fin de descanso: vibración (si el teléfono la tiene) y pitido. */
export function alertRestDone() {
  try {
    navigator.vibrate?.([250, 120, 250]);
  } catch {
    /* sin vibración */
  }
  void beep();
}
