import { describe, expect, it } from 'vitest';
import { ESTILOS, STYLE_IDS } from '@/data/estilos';
import estilosCss from '@/styles/estilos.css?raw';
import { contrast, inkOn, sanitizePrefs, tonesOf } from './theme';

describe('ajustes guardados', () => {
  it('v2: tus colores pasan al estilo Gimnasio y no a los demás', () => {
    const p = sanitizePrefs({ v: 2, hyp: '#123456', str: '#f2640f', rec: '#0aa8c2', name: 'Ana', bodyKg: 80, sex: 'mujer' });
    expect(p.style).toBe('gimnasio');
    expect(tonesOf(p)).toEqual({ hyp: '#123456', str: '#f2640f', rec: '#0aa8c2' });
    expect(tonesOf(p, 'marina')).toEqual(ESTILOS.marina.tones);
    expect(p).toMatchObject({ name: 'Ana', bodyKg: 80, sex: 'mujer' });
  });
  it('v3: ida y vuelta, y descarta lo inválido', () => {
    const saved = [{ id: 'e1', name: ' Mi noche ', base: 'zoro', tones: { hyp: '#ffffff', str: 'rojo', rec: '#000000' } }, { id: 'e2', name: 'x', base: 'nada' }];
    const p = sanitizePrefs({ v: 3, style: 'uchiha', colors: { uchiha: { hyp: '#111111' } }, saved });
    expect(p.style).toBe('uchiha');
    expect(tonesOf(p).hyp).toBe('#111111');
    expect(p.saved).toEqual([{ id: 'e1', name: 'Mi noche', base: 'zoro', tones: { hyp: '#ffffff', str: ESTILOS.zoro.tones.str, rec: '#000000' } }]);
    expect(sanitizePrefs({ ...p, v: 3 })).toEqual(p);
    expect(sanitizePrefs('basura').style).toBe('gimnasio');
  });
  it('efectos: completos y sin sonido si no hay nada guardado; lo inválido se descarta', () => {
    expect(sanitizePrefs({ v: 3, style: 'zoro' })).toMatchObject({ fx: 'full', fxSound: false });
    expect(sanitizePrefs({ v: 3, fx: 'moments', fxSound: true })).toMatchObject({ fx: 'moments', fxSound: true });
    expect(sanitizePrefs({ v: 3, fx: 'todo', fxSound: 'sí' })).toMatchObject({ fx: 'full', fxSound: false });
  });
  it('estilos retirados: el activo pasa a Gimnasio y los propios conservan nombre y colores', () => {
    const tones = { hyp: '#7c3aed', str: '#c2410c', rec: '#00789a' };
    const p = sanitizePrefs({ v: 3, style: 'manga', colors: { manga: tones }, saved: [{ id: 'e1', name: 'Tinta', base: 'manga', tones }] });
    expect(p.style).toBe('gimnasio');
    expect(tonesOf(p)).toEqual(ESTILOS.gimnasio.tones);
    expect(p.saved).toEqual([{ id: 'e1', name: 'Tinta', base: 'gimnasio', tones }]);
  });
});

/** Variables de un estilo leídas del CSS real. */
const css = estilosCss;
const varsOf = (id: string) => Object.fromEntries([...css.slice(css.indexOf(`[data-style='${id}'] {`)).split('}')[0].matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]]));

describe.each(STYLE_IDS.filter((x) => x !== 'gimnasio'))('contraste AA en %s', (id) => {
  const v = varsOf(id);
  const { tones, presets, background } = ESTILOS[id];
  it('el fondo del catálogo es el del CSS', () => expect(v.background).toBe(background));
  it.each(['foreground', 'muted-foreground', 'neon', 'ok', 'warn', 'destructive'])('%s se lee sobre fondo y superficies', (key) => {
    for (const bg of ['background', 'surface', 'surface-2']) expect(contrast(v[key], v[bg]), `${key} sobre ${bg}`).toBeGreaterThanOrEqual(4.5);
  });
  it('tonos del día y sus letras', () => {
    expect(contrast(v.neon, v['neon-ink'])).toBeGreaterThanOrEqual(4.5);
    for (const c of [...Object.values(tones), ...presets]) {
      expect(contrast(c, v.surface), `${c} sobre superficie`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(c, inkOn(c, id)), `letra sobre ${c}`).toBeGreaterThanOrEqual(4.5);
    }
  });
});
